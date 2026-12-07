import { Trophy, Swords, Skull, Users, Star, Shield, Clock, Coins, Map as MapIcon, Gamepad2, Tag } from 'lucide-react'

/* Qualquer arquivo em src/assets/stats/<nome>.(png|webp|svg) substitui o ícone padrão. */
const files = import.meta.glob('../../assets/stats/*.{png,webp,svg}', { eager: true, import: 'default' })
const custom = {}
Object.entries(files).forEach(([path, url]) => {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '')
  custom[name] = url
})

const FALLBACK = {
  trophy: { Icon: Trophy, color: '#ffd43b' },
  wins3v3: { Icon: Swords, color: '#38bdf8' },
  solo: { Icon: Skull, color: '#e2e8f0' },
  duo: { Icon: Users, color: '#e2e8f0' },
  exp: { Icon: Star, color: '#38bdf8' },
  club: { Icon: Shield, color: '#38bdf8' },
  clock: { Icon: Clock, color: '#94a3b8' },
  battles: { Icon: Swords, color: '#f87171' },
  coins: { Icon: Coins, color: '#ffd43b' },
  map: { Icon: MapIcon, color: '#4ade80' },
  brawlers: { Icon: Gamepad2, color: '#a855f7' },
  tag: { Icon: Tag, color: '#94a3b8' },
}

/* Troca um ícone do lucide pela imagem do jogo equivalente (se existir em src/assets/stats).
   Uso: <GameIcon as={Trophy} size={16} />  → mostra trophy.png; sem imagem, cai no ícone original. */
const LUCIDE_TO_GAME = {
  Trophy: 'trophy', Medal: 'trophy', Clock: 'clock', Timer: 'clock', Map: 'map', Gamepad2: 'brawlers',
  Users: 'club', Building2: 'club', Sparkles: 'bling', Bot: 'coach', Image: 'profile', Zap: 'power',
  TrendingUp: 'coins', Puzzle: 'puzzle', HelpCircle: 'help', Swords: 'battles', Star: 'star', History: 'clock',
  Flame: 'bling', Target: 'power', Crown: 'trophy', Medal: 'trophy',
}
export function GameIcon({ as: Icon, size = 16, style, ...rest }) {
  const key = LUCIDE_TO_GAME[Icon?.displayName]
  if (key && custom[key]) {
    return <img src={custom[key]} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0, ...style }} />
  }
  return Icon ? <Icon size={size} style={style} {...rest} /> : null
}

export default function StatIcon({ name, size = 16 }) {
  if (custom[name]) {
    return <img src={custom[name]} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0 }} />
  }
  const f = FALLBACK[name]
  if (!f) return null
  const { Icon, color } = f
  return <Icon size={size} color={color} style={{ flexShrink: 0 }} />
}
