import { players as mockPlayers, brawlers as mockBrawlers, maps, modes } from '../data/mockData'

const CUSTOM_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const PROXY_BASE = CUSTOM_BASE_URL || '/bs-api'

export function getProfileIconUrl(iconId) {
  const safeId = iconId || 28000000
  return `https://cdn.brawlify.com/profile-icons/regular/${safeId}.png`
}

export function getBrawlerImageUrl(brawlerId) {
  return `https://cdn.brawlify.com/brawlers/borderless/${brawlerId}.png`
}

const MODE_META = {
  gemGrab: { label: 'Pique-Gema', slug: 'gem-grab' },
  brawlBall: { label: 'Fute-Brawl', slug: 'brawl-ball' },
  basketBrawl: { label: 'Brawl Basquete', slug: 'basket-brawl' },
  volleyBrawl: { label: 'Vôlei Brawl', slug: 'volley-brawl' },
  hockey: { label: 'Brawl Hóquei', slug: 'hockey' },
  showdown: { label: 'Combate', slug: 'showdown' },
  soloShowdown: { label: 'Combate Solo', slug: 'solo-showdown' },
  duoShowdown: { label: 'Combate Duplo', slug: 'duo-showdown' },
  trioShowdown: { label: 'Combate Trio', slug: 'trio-showdown' },
  heist: { label: 'Roubo', slug: 'heist' },
  bounty: { label: 'Caça Estrelas', slug: 'bounty' },
  knockout: { label: 'Nocaute', slug: 'knockout' },
  hotZone: { label: 'Zona Estratégica', slug: 'hot-zone' },
  siege: { label: 'Cerco', slug: 'siege' },
  wipeout: { label: 'Extermínio', slug: 'wipeout' },
  duels: { label: 'Duelos', slug: 'duels' },
  payload: { label: 'Carga', slug: 'payload' },
  bigGame: { label: 'Caçada', slug: 'big-game' },
  bossFight: { label: 'Briga de Chefes', slug: 'boss-fight' },
  roboRumble: { label: 'Todos Contra Um', slug: 'robo-rumble' },
}

export function formatModeName(rawMode) {
  if (!rawMode) return 'Modo'
  const key = String(rawMode).trim()
  if (MODE_META[key]) return MODE_META[key].label
  const lower = key.toLowerCase()
  const foundEntry = Object.entries(MODE_META).find(([k]) => k.toLowerCase() === lower)
  if (foundEntry) return foundEntry[1].label
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/^./, (c) => c.toUpperCase())
}

export function getModePhotoUrl(rawMode) {
  const key = String(rawMode || '').trim()
  const lower = key.toLowerCase()
  const foundEntry =
    MODE_META[key] ||
    Object.entries(MODE_META).find(
      ([k, v]) => k.toLowerCase() === lower || v.label.toLowerCase() === lower
    )?.[1]
  const slug =
    foundEntry?.slug ||
    lower
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  return `https://cdn.brawlify.com/game-modes/regular/${slug}.png`
}

export function normalizeTag(rawTag) {
  const cleaned = String(rawTag || '')
    .trim()
    .toUpperCase()
    .replace(/^#/, '')
  return cleaned ? `#${cleaned}` : ''
}

export function encodeTag(tag) {
  const normalized = normalizeTag(tag)
  return encodeURIComponent(normalized)
}

async function bsFetch(endpoint) {
  const res = await fetch(`${PROXY_BASE}${endpoint}`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    let message = `Erro da API (${res.status})`
    if (res.status === 403) {
      message = 'Acesso negado (403): verifique BRAWL_STARS_TOKEN no .env e o IP liberado no painel da Supercell.'
    } else if (res.status === 404) {
      message = 'Jogador ou TAG não encontrado (404).'
    } else if (res.status === 429) {
      message = 'Muitas requisições (429): aguarde alguns segundos e tente novamente.'
    }
    throw new Error(message)
  }
  return res.json()
}

const RARITY_PALETTE = ['#94A3B8', '#34D399', '#38BDF8', '#A855F7', '#F87171', '#FFD43B']

export function mapApiPlayerToApp(apiPlayer, index = 0) {
  const rawBrawlers = Array.isArray(apiPlayer.brawlers) ? apiPlayer.brawlers : []
  const sortedByTrophies = [...rawBrawlers].sort((a, b) => (b.trophies || 0) - (a.trophies || 0))
  const topBrawler = sortedByTrophies[0]
  const totalTrophies = apiPlayer.trophies || 0
  const soloWins = apiPlayer['3vs3Victories'] || 0
  const duoWins = apiPlayer.soloVictories || 0
  const wins = soloWins + duoWins + (apiPlayer.duoVictories || 0)
  const matches = Math.max(wins, Math.round(totalTrophies * 1.4))
  const winRate = matches > 0 ? Math.min(85, Math.max(45, Number(((wins / matches) * 100).toFixed(1)))) : 52.0

  const roster = sortedByTrophies.map((b) => ({
    id: b.id,
    name: b.name,
    trophies: b.trophies || 0,
    highestTrophies: b.highestTrophies || b.trophies || 0,
    power: b.power || 1,
    rank: b.rank || 1,
    gadgets: Array.isArray(b.gadgets) ? b.gadgets.length : 0,
    starPowers: Array.isArray(b.starPowers) ? b.starPowers.length : 0,
    gears: Array.isArray(b.gears) ? b.gears.length : 0,
    hyperCharges: Array.isArray(b.hyperCharges) ? b.hyperCharges.length : 0,
  }))

  return {
    id: `live-${apiPlayer.tag.replace('#', '')}`,
    name: apiPlayer.name || 'Jogador',
    tag: normalizeTag(apiPlayer.tag),
    iconId: apiPlayer.icon?.id || 28000000,
    trophies: totalTrophies,
    highestTrophies: apiPlayer.highestTrophies || totalTrophies,
    delta: 0,
    color: RARITY_PALETTE[index % RARITY_PALETTE.length],
    region: 'API',
    club: apiPlayer.club?.name || 'Sem clube',
    clubTag: apiPlayer.club?.tag || '',
    favoriteBrawler: topBrawler?.id || 16000000,
    favoriteBrawlerName: topBrawler?.name || 'Shelly',
    wins,
    winRate,
    matches,
    level: apiPlayer.expLevel || 1,
    brawlerRoster: roster,
    isLive: true,
    fetchedAt: Date.now(),
    wins3v3: apiPlayer['3vs3Victories'] || 0,
    winsSolo: apiPlayer.soloVictories || 0,
    winsDuo: apiPlayer.duoVictories || 0,
    expPoints: apiPlayer.expPoints || 0,
    nameColor: apiPlayer.nameColor || '',
    qualifiedChampionship: Boolean(apiPlayer.isQualifiedFromChampionshipChallenge),
  }
}

export async function fetchLivePlayerByTag(tag, index = 0) {
  const encoded = encodeTag(tag)
  if (!encoded) throw new Error('Informe uma TAG válida (ex: #2PP).')
  const data = await bsFetch(`/players/${encoded}`)
  return mapApiPlayerToApp(data, index)
}

function formatResultLabel(battle) {
  if (battle.result === 'victory') return 'Vitória'
  if (battle.result === 'defeat') return 'Derrota'
  if (battle.result === 'draw') return 'Empate'
  if (typeof battle.rank === 'number') return `#${battle.rank}`
  return battle.result || 'Concluída'
}

function parseBattleTime(raw) {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/.exec(String(raw || ''))
  if (!m) return null
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]))
}

function findMyBrawler(battle, myTag) {
  if (battle.brawler) return battle.brawler
  const all = [...(battle.teams || []).flat(), ...(battle.players || [])]
  return all.find((p) => p.tag === myTag)?.brawler || null
}

export async function fetchPlayerBattlelog(tag) {
  const encoded = encodeTag(tag)
  if (!encoded) return []
  const myTag = normalizeTag(tag)
  const data = await bsFetch(`/players/${encoded}/battlelog`)
  const items = Array.isArray(data.items) ? data.items : []
  return items.slice(0, 25).map((entry, idx) => {
    const battle = entry.battle || {}
    const event = entry.event || {}
    const rawMode = battle.mode || event.mode || 'Modo'
    const mine = findMyBrawler(battle, myTag)
    const outcome =
      battle.result === 'victory'
        ? 'win'
        : battle.result === 'defeat'
        ? 'loss'
        : battle.result === 'draw'
        ? 'draw'
        : typeof battle.rank === 'number'
        ? 'rank'
        : 'other'
    return {
      id: `${entry.battleTime || idx}-${idx}`,
      rawMode,
      mode: formatModeName(rawMode),
      modePhotoUrl: getModePhotoUrl(rawMode),
      map: event.map || 'Mapa',
      result: formatResultLabel(battle),
      trophyChange: battle.trophyChange ?? 0,
      brawlerName: mine?.name || battle.teams?.[0]?.[0]?.brawler?.name || 'Brawler',
      brawlerId: mine?.id || battle.teams?.[0]?.[0]?.brawler?.id || null,
      outcome,
      rank: typeof battle.rank === 'number' ? battle.rank : null,
      type: battle.type || '',
      duration: battle.duration || null,
      time: parseBattleTime(entry.battleTime),
      isStarPlayer: battle.starPlayer?.tag === myTag,
      brawlerPower: mine?.power || null,
    }
  })
}

export async function fetchClubByTag(clubTag) {
  const encoded = encodeTag(clubTag)
  if (!encoded) return null
  return bsFetch(`/clubs/${encoded}`)
}

const KNOWN_BRAWLER_META = new Map([
  ['shelly', { rarity: 'Inicial', role: 'Detonador' }],
  ['colt', { rarity: 'Raro', role: 'Detonador' }],
  ['bull', { rarity: 'Raro', role: 'Tanque' }],
  ['brock', { rarity: 'Raro', role: 'Atirador' }],
  ['jessie', { rarity: 'Raro', role: 'Controle' }],
  ['nita', { rarity: 'Raro', role: 'Controle' }],
  ['dynamike', { rarity: 'Raro', role: 'Detonador' }],
  ['el primo', { rarity: 'Raro', role: 'Tanque' }],
  ['rosa', { rarity: 'Raro', role: 'Tanque' }],
  ['rico', { rarity: 'Super Raro', role: 'Detonador' }],
  ['barley', { rarity: 'Super Raro', role: 'Controle' }],
  ['poco', { rarity: 'Super Raro', role: 'Suporte' }],
  ['pam', { rarity: 'Super Raro', role: 'Suporte' }],
  ['frank', { rarity: 'Super Raro', role: 'Tanque' }],
  ['darryl', { rarity: 'Super Raro', role: 'Tanque' }],
  ['penny', { rarity: 'Super Raro', role: 'Controle' }],
  ['carl', { rarity: 'Super Raro', role: 'Controle' }],
  ['jacky', { rarity: 'Super Raro', role: 'Tanque' }],
  ['8-bit', { rarity: 'Super Raro', role: 'Detonador' }],
  ['tick', { rarity: 'Super Raro', role: 'Controle' }],
  ['piper', { rarity: 'Épico', role: 'Atirador' }],
  ['bea', { rarity: 'Épico', role: 'Atirador' }],
  ['emz', { rarity: 'Épico', role: 'Controle' }],
  ['gale', { rarity: 'Épico', role: 'Controle' }],
  ['nani', { rarity: 'Épico', role: 'Atirador' }],
  ['edgar', { rarity: 'Épico', role: 'Assassino' }],
  ['colette', { rarity: 'Épico', role: 'Detonador' }],
  ['lou', { rarity: 'Épico', role: 'Controle' }],
  ['belle', { rarity: 'Épico', role: 'Atirador' }],
  ['ash', { rarity: 'Épico', role: 'Tanque' }],
  ['lola', { rarity: 'Épico', role: 'Detonador' }],
  ['sam', { rarity: 'Épico', role: 'Tanque' }],
  ['bonnie', { rarity: 'Épico', role: 'Atirador' }],
  ['maisie', { rarity: 'Épico', role: 'Detonador' }],
  ['hank', { rarity: 'Épico', role: 'Tanque' }],
  ['pearl', { rarity: 'Épico', role: 'Detonador' }],
  ['larry & lawrie', { rarity: 'Épico', role: 'Controle' }],
  ['angelo', { rarity: 'Épico', role: 'Atirador' }],
  ['berry', { rarity: 'Épico', role: 'Suporte' }],
  ['mortis', { rarity: 'Mítico', role: 'Assassino' }],
  ['tara', { rarity: 'Mítico', role: 'Controle' }],
  ['gene', { rarity: 'Mítico', role: 'Controle' }],
  ['max', { rarity: 'Mítico', role: 'Suporte' }],
  ['mr. p', { rarity: 'Mítico', role: 'Controle' }],
  ['byron', { rarity: 'Mítico', role: 'Suporte' }],
  ['squeak', { rarity: 'Mítico', role: 'Controle' }],
  ['griff', { rarity: 'Mítico', role: 'Detonador' }],
  ['buster', { rarity: 'Mítico', role: 'Tanque' }],
  ['otis', { rarity: 'Mítico', role: 'Controle' }],
  ['r-t', { rarity: 'Mítico', role: 'Detonador' }],
  ['willow', { rarity: 'Mítico', role: 'Controle' }],
  ['chuck', { rarity: 'Mítico', role: 'Detonador' }],
  ['charlie', { rarity: 'Mítico', role: 'Controle' }],
  ['melodie', { rarity: 'Mítico', role: 'Assassino' }],
  ['clancy', { rarity: 'Mítico', role: 'Detonador' }],
  ['moe', { rarity: 'Mítico', role: 'Detonador' }],
  ['juju', { rarity: 'Mítico', role: 'Controle' }],
  ['meeple', { rarity: 'Mítico', role: 'Controle' }],
  ['spike', { rarity: 'Lendário', role: 'Detonador' }],
  ['crow', { rarity: 'Lendário', role: 'Assassino' }],
  ['leon', { rarity: 'Lendário', role: 'Assassino' }],
  ['sandy', { rarity: 'Lendário', role: 'Controle' }],
  ['amber', { rarity: 'Lendário', role: 'Controle' }],
  ['meg', { rarity: 'Lendário', role: 'Tanque' }],
  ['cordelius', { rarity: 'Lendário', role: 'Assassino' }],
  ['chester', { rarity: 'Lendário', role: 'Detonador' }],
  ['kit', { rarity: 'Lendário', role: 'Suporte' }],
  ['draco', { rarity: 'Lendário', role: 'Tanque' }],
  ['kenji', { rarity: 'Lendário', role: 'Assassino' }],
])

export async function fetchLiveBrawlersCatalog() {
  const data = await bsFetch('/brawlers')
  const items = Array.isArray(data.items) ? data.items : []
  return items.map((item, idx) => {
    const cleanName = String(item.name || '').trim()
    const known = KNOWN_BRAWLER_META.get(cleanName.toLowerCase())
    const rarity = known?.rarity || 'Mítico'
    const role = known?.role || rolesSafe(idx)
    return {
      id: item.id,
      name: cleanName,
      rarity,
      role,
      popularity: Math.max(35, Math.min(96, 94 - ((idx * 7) % 58))),
      color: RARITY_PALETTE[idx % RARITY_PALETTE.length],
    }
  })
}

function rolesSafe(idx) {
  const list = ['Tanque', 'Atirador', 'Assassino', 'Suporte', 'Controle']
  return list[idx % list.length]
}

export const getPlayers = () => Promise.resolve(mockPlayers)
export const getBrawlers = () => Promise.resolve(mockBrawlers)

const BRAWLIFY_EVENTS_URL = 'https://api.brawlify.com/v1/events'
const BRAWLIFY_MAPS_URL = 'https://api.brawlify.com/v1/maps'
const BRAWLIFY_BRAWLERS_URL = 'https://api.brawlify.com/v1/brawlers'
const MAPS_CACHE_KEY = 'brawlstats:liveMapsCache:v5'
const MAPS_CACHE_TTL_MS = 2 * 60 * 1000

const GAME_ROTATION_SNAPSHOT = [
  {
    id: 'game-now-showdown',
    name: 'Bosque dos lírios',
    mode: 'showdown',
    winRate: '53.4',
    topBrawler: 'El Primo',
    rotation: 'Novo mapa em: 4h 28m',
    accent: '#22C55E',
    isLive: true,
  },
  {
    id: 'game-now-brawlball',
    name: 'Disputa 1123581321',
    mode: 'brawlBall',
    winRate: '54.1',
    topBrawler: 'El Primo',
    rotation: 'Novo mapa em: 16h 28m',
    accent: '#38BDF8',
    isLive: true,
  },
  {
    id: 'game-now-knockout',
    name: 'Golpe de sorte',
    mode: 'knockout',
    winRate: '52.8',
    topBrawler: 'Piper',
    rotation: 'Novo mapa em: 10h 28m',
    accent: '#F97316',
    isLive: true,
  },
  {
    id: 'game-now-gemgrab',
    name: 'Dupla condenada',
    mode: 'gemGrab',
    winRate: '53.0',
    topBrawler: 'Spike',
    rotation: 'Novo mapa em: 8h 28m',
    accent: '#A855F7',
    isLive: true,
  },
  {
    id: 'game-now-heist',
    name: 'Fluxo de caixa',
    mode: 'heist',
    winRate: '52.5',
    topBrawler: 'Colt',
    rotation: 'Zona Estratégica em: 2h 28m',
    accent: '#EC4899',
    isLive: true,
  },
  {
    id: 'game-now-hockey',
    name: 'Combate escorregadio',
    mode: 'hockey',
    winRate: '53.2',
    topBrawler: 'El Primo',
    rotation: 'Novo mapa em: 18h 22m',
    accent: '#38BDF8',
    isLive: true,
  },
  {
    id: 'game-now-brawlball-5v5',
    name: 'Streamer sem-noção',
    mode: 'brawlBall',
    winRate: '52.9',
    topBrawler: 'Shelly',
    rotation: 'Extermínio 5x5 em: 20h 22m',
    accent: '#2563EB',
    isLive: true,
  },
  {
    id: 'game-now-arena',
    name: 'Ameaça tripla',
    mode: 'brawlArena',
    winRate: '53.7',
    topBrawler: 'Leon',
    rotation: 'Novo mapa em: 22h 22m',
    accent: '#14B8A6',
    isLive: true,
  },
  {
    id: 'game-now-basket',
    name: 'Fominha',
    mode: 'basketBrawl',
    winRate: '52.6',
    topBrawler: 'El Primo',
    rotation: 'Extermínio em: 12h 22m',
    accent: '#FB923C',
    isLive: true,
  },
  {
    id: 'game-now-duels',
    name: 'Falsa sensação de segurança',
    mode: 'duels',
    winRate: '54.0',
    topBrawler: 'Mortis',
    rotation: 'Caça-Estrelas em: 22m 54s',
    accent: '#EF4444',
    isLive: true,
  },
]

const BRAWLER_ID_NAMES = {
  16000000: 'Shelly',
  16000001: 'Colt',
  16000002: 'Bull',
  16000003: 'Brock',
  16000004: 'Rico',
  16000005: 'Spike',
  16000006: 'Barley',
  16000007: 'Jessie',
  16000008: 'Nita',
  16000009: 'Dynamike',
  16000010: 'El Primo',
  16000011: 'Mortis',
  16000012: 'Crow',
  16000013: 'Poco',
  16000014: 'Mortis',
  16000015: 'Piper',
  16000016: 'Pam',
  16000017: 'Frank',
  16000018: 'Tara',
  16000023: 'Leon',
  16000024: 'Rosa',
  16000042: 'Edgar',
}

function readMapsCache() {
  try {
    const raw = localStorage.getItem(MAPS_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) return null
    return parsed
  } catch {
    return null
  }
}

function writeMapsCache(items) {
  try {
    localStorage.setItem(
      MAPS_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), items })
    )
  } catch {
    /* ignora storage indisponível */
  }
}

function formatRotationRemaining(endTimeStr) {
  if (!endTimeStr) return 'Rotação ativa'
  const endMs = Date.parse(endTimeStr)
  if (!Number.isFinite(endMs)) return 'Rotação ativa'
  const diffMs = endMs - Date.now()
  if (diffMs <= 0) return 'Atualizando rotação'
  const totalMinutes = Math.round(diffMs / 60000)
  if (totalMinutes < 60) return `Novo mapa em: ${totalMinutes}m`
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  return mins > 0 ? `Novo mapa em: ${hours}h ${mins}m` : `Novo mapa em: ${hours}h`
}

async function fetchBrawlersNameMap() {
  try {
    const res = await fetch(BRAWLIFY_BRAWLERS_URL, { headers: { Accept: 'application/json' } })
    if (!res.ok) return {}
    const data = await res.json()
    const list = Array.isArray(data?.list) ? data.list : Array.isArray(data) ? data : []
    const dict = {}
    for (const b of list) {
      if (b && b.id != null && b.name) {
        dict[Number(b.id)] = String(b.name).trim()
      }
    }
    return dict
  } catch {
    return {}
  }
}

async function fetchCatalogMapsById() {
  try {
    const res = await fetch(BRAWLIFY_MAPS_URL, { headers: { Accept: 'application/json' } })
    if (!res.ok) return { byId: {}, byName: {} }
    const data = await res.json()
    const list = Array.isArray(data?.list) ? data.list : Array.isArray(data) ? data : []
    const byId = {}
    const byName = {}
    for (const m of list) {
      if (!m) continue
      const cleanName = m.name ? String(m.name).trim() : ''
      if (m.id != null && cleanName) {
        byId[Number(m.id)] = {
          name: cleanName,
          mode: m.gameMode?.hash || m.gameMode?.name || '',
          imageUrl: m.imageUrl || null,
          color: m.gameMode?.color || null,
        }
      }
      if (cleanName) {
        byName[cleanName.toLowerCase()] = cleanName
      }
    }
    return { byId, byName }
  } catch {
    return { byId: {}, byName: {} }
  }
}

function cleanMapName(rawName, catalogEntry, catalogByName) {
  const base = rawName ? String(rawName).trim() : ''
  const fromId = catalogEntry?.name ? String(catalogEntry.name).trim() : ''
  const candidate = fromId || base
  if (!candidate) return 'Mapa'
  const lower = candidate.toLowerCase()
  if (catalogByName && catalogByName[lower]) {
    return catalogByName[lower]
  }
  return candidate.replace(/\s+/g, ' ').trim()
}

export async function fetchLiveRotationMaps({ force = false } = {}) {
  const cached = readMapsCache()
  if (!force && cached && Date.now() - cached.savedAt < MAPS_CACHE_TTL_MS) {
    return cached.items
  }

  try {
    const [eventsRes, brawlerNames, catalogMaps] = await Promise.all([
      fetch(BRAWLIFY_EVENTS_URL, { headers: { Accept: 'application/json' } }),
      fetchBrawlersNameMap(),
      fetchCatalogMapsById(),
    ])
    if (!eventsRes.ok) {
      throw new Error(`HTTP ${eventsRes.status}`)
    }
    const data = await eventsRes.json()
    const activeList = Array.isArray(data?.active) ? data.active : []

    const seenKeys = new Set()
    const mapped = activeList
      .filter((ev) => ev && ev.map && (ev.map.name || ev.map.id != null))
      .map((ev, idx) => {
        const mapId = ev.map?.id != null ? Number(ev.map.id) : null
        const catEntry = mapId != null ? catalogMaps.byId?.[mapId] : null
        const resolvedName = cleanMapName(ev.map?.name, catEntry, catalogMaps.byName)
        const modeRaw =
          ev.map?.gameMode?.hash ||
          ev.map?.gameMode?.name ||
          catEntry?.mode ||
          ev.slot?.name ||
          'Modo'
        const statsList = Array.isArray(ev.map?.stats) ? ev.map.stats : []
        const bestStat = [...statsList].sort(
          (a, b) => (Number(b?.winRate) || 0) - (Number(a?.winRate) || 0)
        )[0]
        const brawlerId = bestStat?.brawler != null ? Number(bestStat.brawler) : null
        const brawlerLabel =
          (brawlerId != null && (brawlerNames[brawlerId] || BRAWLER_ID_NAMES[brawlerId])) ||
          (brawlerId != null ? `Brawler #${brawlerId}` : 'Meta atual')

        const dedupKey = `${mapId ?? resolvedName.toLowerCase()}-${String(modeRaw).toLowerCase()}`
        if (seenKeys.has(dedupKey)) return null
        seenKeys.add(dedupKey)

        return {
          id: `live-now-${ev.slot?.id ?? 'slot'}-${mapId ?? idx}`,
          name: resolvedName,
          mode: modeRaw,
          winRate: bestStat?.winRate != null ? Number(bestStat.winRate).toFixed(1) : '52.0',
          pickRate: bestStat?.useRate != null ? Number(bestStat.useRate).toFixed(1) : null,
          topBrawler: brawlerLabel,
          rotation: formatRotationRemaining(ev.endTime),
          accent: ev.map?.gameMode?.color || catEntry?.color || '#38BDF8',
          imageUrl: ev.map?.imageUrl || catEntry?.imageUrl || null,
          isLive: true,
        }
      })
      .filter(Boolean)

    if (mapped.length > 0) {
      writeMapsCache(mapped)
      return mapped
    }
  } catch {
    /* usa cache ou snapshot atualizado do jogo abaixo */
  }

  if (cached?.items?.length) {
    return cached.items
  }

  return GAME_ROTATION_SNAPSHOT
}

export const getMaps = ({ force = false } = {}) => fetchLiveRotationMaps({ force })
export const getModes = () => Promise.resolve(modes)
