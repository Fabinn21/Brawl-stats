import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  players as mockPlayers,
  brawlers as mockBrawlers,
} from '../data/mockData'
import { fetchLivePlayerByTag, fetchLiveBrawlersCatalog, normalizeTag } from '../services/brawlApi'

const AppContext = createContext(null)

const SETTINGS_KEY = 'brawlstats:settings'
const SAVED_TAGS_KEY = 'brawlstats:savedTags'
const TRACKED_KEY = 'brawlstats:tracked'
const defaultSettings = { animations: true, compact: false }
const AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(fallback) ? parsed : { ...fallback, ...parsed }
  } catch {
    return fallback
  }
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignora */
  }
}

export function matchesQuery(player, query) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const bare = q.replace(/^#/, '')
  return player.name.toLowerCase().includes(q) || player.tag.toLowerCase().replace('#', '').includes(bare)
}

export function AppProvider({ children }) {
  const [players, setPlayers] = useState(mockPlayers)
  const [brawlers, setBrawlers] = useState(mockBrawlers)
  const [savedTags, setSavedTags] = useState(() => loadStored(SAVED_TAGS_KEY, []))
  const [trackedTags, setTrackedTags] = useState(() => loadStored(TRACKED_KEY, []))
  const [dataError, setDataError] = useState(null)
  const [loadingApi, setLoadingApi] = useState(false)

  const [query, setQuery] = useState('')
  const [settings, setSettings] = useState(() => loadStored(SETTINGS_KEY, defaultSettings))
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const playersRef = useRef(players)
  const savedTagsRef = useRef(savedTags)
  const trackedTagsRef = useRef(trackedTags)

  useEffect(() => {
    playersRef.current = players
  }, [players])

  useEffect(() => {
    savedTagsRef.current = savedTags
  }, [savedTags])

  useEffect(() => {
    trackedTagsRef.current = trackedTags
  }, [trackedTags])

  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message })
    toastTimer.current = setTimeout(() => setToast(null), 3600)
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  useEffect(() => {
    saveStored(SETTINGS_KEY, settings)
    document.documentElement.dataset.motion = settings.animations ? 'on' : 'off'
    document.documentElement.dataset.density = settings.compact ? 'compact' : 'comfortable'
  }, [settings])

  useEffect(() => {
    saveStored(SAVED_TAGS_KEY, savedTags)
  }, [savedTags])

  useEffect(() => {
    saveStored(TRACKED_KEY, trackedTags)
  }, [trackedTags])

  const toggleTracked = useCallback((rawTag) => {
    const tag = normalizeTag(rawTag)
    if (!tag) return
    setTrackedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [tag, ...prev]))
    setSavedTags((prev) => (prev.includes(tag) ? prev : [tag, ...prev]))
  }, [])

  const searchPlayerByTag = useCallback(async (rawTag) => {
    const normalized = normalizeTag(rawTag)
    if (!normalized) return null
    setLoadingApi(true)
    setDataError(null)
    try {
      const livePlayer = await fetchLivePlayerByTag(normalized, playersRef.current.length)
      setPlayers((prev) => {
        const withoutDup = prev.filter((p) => p.tag !== livePlayer.tag)
        return [livePlayer, ...withoutDup]
      })
      setSavedTags((prev) => (prev.includes(normalized) ? prev : [normalized, ...prev]))
      showToast(`Perfil ${livePlayer.name} (${livePlayer.tag}) carregado da API!`)
      return livePlayer
    } catch (err) {
      setDataError(err.message)
      showToast(err.message)
      return null
    } finally {
      setLoadingApi(false)
    }
  }, [showToast])

  const syncBrawlersFromApi = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoadingApi(true)
      setDataError(null)
    }
    try {
      const liveBrawlers = await fetchLiveBrawlersCatalog()
      if (liveBrawlers.length > 0) {
        setBrawlers(liveBrawlers)
        if (!silent) {
          showToast(`${liveBrawlers.length} Brawlers sincronizados da API oficial!`)
        }
      }
    } catch (err) {
      if (!silent) {
        setDataError(err.message)
        showToast(err.message)
      }
    } finally {
      if (!silent) {
        setLoadingApi(false)
      }
    }
  }, [showToast])

  const refreshTrackedAndSavedPlayers = useCallback(async () => {
    const tagsToRefresh = [...new Set([...trackedTagsRef.current, ...savedTagsRef.current])].slice(0, 6)
    if (!tagsToRefresh.length) return
    try {
      const results = await Promise.allSettled(
        tagsToRefresh.map((tag, idx) => fetchLivePlayerByTag(tag, idx))
      )
      const loaded = results
        .filter((r) => r.status === 'fulfilled' && r.value)
        .map((r) => r.value)
      if (loaded.length > 0) {
        setPlayers((prev) => {
          const liveTags = new Set(loaded.map((p) => p.tag))
          return [...loaded, ...prev.filter((p) => !liveTags.has(p.tag))]
        })
      }
    } catch {
      /* atualização automática silenciosa */
    }
  }, [])

  // Atualização automática inicial + periódica em segundo plano (jogadores salvos/acompanhados + catálogo de Brawlers)
  useEffect(() => {
    let active = true

    const runAutoSync = async () => {
      if (!active) return
      await Promise.allSettled([
        refreshTrackedAndSavedPlayers(),
        syncBrawlersFromApi({ silent: true }),
      ])
    }

    runAutoSync()
    const timer = setInterval(runAutoSync, AUTO_SYNC_INTERVAL_MS)

    const onFocusOrVisible = () => {
      if (active && document.visibilityState === 'visible') {
        runAutoSync()
      }
    }
    window.addEventListener('focus', onFocusOrVisible)
    document.addEventListener('visibilitychange', onFocusOrVisible)

    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus', onFocusOrVisible)
      document.removeEventListener('visibilitychange', onFocusOrVisible)
    }
  }, [refreshTrackedAndSavedPlayers, syncBrawlersFromApi])

  const clearSearchHistory = useCallback(() => {
    setSavedTags([])
    showToast('Histórico de pesquisas limpo.')
  }, [showToast])

  const resetDemo = useCallback(() => {
    setPlayers(mockPlayers)
    setBrawlers(mockBrawlers)
    setSavedTags([])
    setTrackedTags([])
    setDataError(null)
    setSettings(defaultSettings)
    setQuery('')
    showToast('Dados de demonstração restaurados.')
  }, [showToast])

  const filteredPlayers = useMemo(() => players.filter((p) => matchesQuery(p, query)), [players, query])

  const value = {
    players,
    brawlers,
    filteredPlayers,
    savedTags,
    trackedTags,
    toggleTracked,
    dataError,
    loadingApi,
    searchPlayerByTag,
    syncBrawlersFromApi: () => syncBrawlersFromApi({ silent: false }),
    query,
    setQuery,
    settings,
    setSettings,
    clearSearchHistory,
    resetDemo,
    toast,
    showToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp deve ser usado dentro de <AppProvider>')
  return ctx
}
