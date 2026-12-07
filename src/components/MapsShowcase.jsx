import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { getMaps, getModes } from '../services/brawlApi'
import FotoModo, { getModeAssetImage } from './FotoModo'

const TRADUCAO_MODOS_PT = {
  gems: 'Pique-Gema',
  gemGrab: 'Pique-Gema',
  'gem-grab': 'Pique-Gema',
  ball: 'Fute-Brawl',
  brawlBall: 'Fute-Brawl',
  'brawl-ball': 'Fute-Brawl',
  showdown: 'Combate',
  soloShowdown: 'Combate Solo',
  'solo-showdown': 'Combate Solo',
  duoShowdown: 'Combate Duplo',
  'duo-showdown': 'Combate Duplo',
  trioShowdown: 'Combate Trio',
  'trio-showdown': 'Combate Trio',
  heist: 'Roubo',
  bounty: 'Caça Estrelas',
  knockout: 'Nocaute',
  zone: 'Zona Estratégica',
  hotZone: 'Zona Estratégica',
  'hot-zone': 'Zona Estratégica',
  hockey: 'Hóquei-Brawl',
  basketBrawl: 'Basquete-Brawl',
  wipeout: 'Extermínio',
  duels: 'Duelos',
  brawlArena: 'Arena Brawl',
}

function nomeModoPtBr(modo) {
  const chave = String(modo || '').trim()
  if (TRADUCAO_MODOS_PT[chave]) return TRADUCAO_MODOS_PT[chave]
  const lower = chave.toLowerCase()
  const found = Object.entries(TRADUCAO_MODOS_PT).find(([k]) => k.toLowerCase() === lower)
  return found ? found[1] : chave
}

const AUTO_REFRESH_INTERVAL_MS = 5 * 60 * 1000

export default function MapsShowcase({ limit, showModeFilter = false }) {
  const [maps, setMaps] = useState([])
  const [modes, setModes] = useState([])
  const [selectedMode, setSelectedMode] = useState('Todos')
  const [refreshing, setRefreshing] = useState(false)

  const loadRotation = useCallback(async (force = false) => {
    if (force) setRefreshing(true)
    try {
      const [m, md] = await Promise.all([getMaps({ force }), getModes()])
      setMaps(Array.isArray(m) ? m : [])
      setModes(Array.isArray(md) ? md : [])
    } finally {
      if (force) setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadRotation(false)
    const intervalId = setInterval(() => {
      loadRotation(true)
    }, AUTO_REFRESH_INTERVAL_MS)

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        loadRotation(false)
      }
    }
    window.addEventListener('focus', onVisibilityOrFocus)
    document.addEventListener('visibilitychange', onVisibilityOrFocus)

    return () => {
      clearInterval(intervalId)
      window.removeEventListener('focus', onVisibilityOrFocus)
      document.removeEventListener('visibilitychange', onVisibilityOrFocus)
    }
  }, [loadRotation])

  const modeOptions = [
    { key: 'Todos', label: 'Todos' },
    ...modes.map((m) => ({
      key: m.id,
      label: nomeModoPtBr(m.name || m.id),
    })),
  ]

  const filtered =
    selectedMode === 'Todos'
      ? maps
      : maps.filter(
          (m) =>
            m.mode === selectedMode ||
            nomeModoPtBr(m.mode) === nomeModoPtBr(selectedMode)
        )
  const list = limit ? filtered.slice(0, limit) : filtered

  return (
    <>
      <div
        className="toolbar"
        style={{
          justifyContent: showModeFilter ? 'space-between' : 'flex-end',
          alignItems: 'center',
          marginBottom: 14,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {showModeFilter && (
          <div className="filters" role="group" aria-label="Filtrar por modo">
            {modeOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`chip ${selectedMode === opt.key ? 'is-active' : ''}`}
                onClick={() => setSelectedMode(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className="btn btn--small"
          onClick={() => loadRotation(true)}
          disabled={refreshing}
        >
          <RefreshCw size={14} /> {refreshing ? 'Atualizando...' : 'Atualizar agora'}
        </button>
      </div>

      <div className="maps-grid">
        {list.map((map) => {
          const modeImg = getModeAssetImage(map.mode)
          return (
            <article
              key={map.id}
              className="map-card card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                padding: 18,
              }}
            >
              <div
                className="map-card__top"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span
                  className="pill"
                  style={{
                    '--accent': map.accent,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    letterSpacing: '0.01em',
                    lineHeight: 1.2,
                  }}
                >
                  <FotoModo modo={map.mode} tamanho={18} />
                </span>

                <span
                  className="muted"
                  style={{
                    fontSize: '0.78rem',
                    lineHeight: 1.25,
                    letterSpacing: '0.01em',
                    textAlign: 'right',
                  }}
                >
                  {map.rotation}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 48,
                }}
              >
                {modeImg && (
                  <img
                    key={`${map.id}-${map.mode}`}
                    src={modeImg}
                    alt={nomeModoPtBr(map.mode)}
                    loading="lazy"
                    style={{
                      width: 46,
                      height: 46,
                      objectFit: 'contain',
                      borderRadius: 10,
                      background: 'rgba(15, 23, 42, 0.5)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      padding: 5,
                      flexShrink: 0,
                    }}
                  />
                )}
                <h3
                  style={{
                    margin: 0,
                    fontSize: '1.04rem',
                    fontWeight: 700,
                    lineHeight: 1.3,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {map.name}
                </h3>
              </div>

              <p
                className="muted"
                style={{
                  margin: 0,
                  fontSize: '0.84rem',
                  lineHeight: 1.4,
                  paddingTop: 8,
                  borderTop: '1px solid var(--border)',
                }}
              >
                <strong>Top Brawler:</strong> {map.topBrawler} · <strong>Taxa:</strong> {map.winRate}%
              </p>
            </article>
          )
        })}
      </div>
    </>
  )
}
