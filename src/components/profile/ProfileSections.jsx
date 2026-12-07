import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts'
import {
  Sparkles,
  Clock,
  Bot,
  Trophy,
  Timer,
  ImageIcon,
  Map as MapIcon,
  Gamepad2,
  Users,
  Copy,
  ExternalLink,
  Lightbulb,
  AlertTriangle,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react'
import { getBrawlerImageUrl, getProfileIconUrl } from '../../services/brawlApi'
import { formatNumber, formatPercent, formatSigned, formatTimeAgo, formatDuration } from '../../utils/format'
import Avatar from '../Avatar'
import { GameIcon } from './StatIcon'
import FotoModo from '../FotoModo'
import { MAX_POWER, coinsToMax } from './ProfileExtras'

const NEED_LIVE = 'Busque uma #TAG real na API para ver estes dados.'
const BAR_PURPLE = '#9333EA'
const BAR_BLUE = '#38bdf8'

/* ----------------------------- Moldura de seção ----------------------------- */
export function Section({ id, icon: Icon, title, aside, children }) {
  return (
    <section id={`sec-${id}`} className="card">
      <div className="card__header">
        <h2>
          {Icon && <GameIcon as={Icon} size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />}
          {title}
        </h2>
        {aside ? <span className="muted">{aside}</span> : null}
      </div>
      {children}
    </section>
  )
}

function Tile({ label, value, sub, tone }) {
  return (
    <div className="pf-tile">
      <small className="muted">{label}</small>
      <strong className={tone ? `pf-tile__value pf-tile__value--${tone}` : 'pf-tile__value'}>{value}</strong>
      {sub ? <span>{sub}</span> : null}
    </div>
  )
}

function SimpleTooltip({ active, payload, unit }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="chart-tooltip">
      <span>{p.label}</span>
      <strong>
        {formatNumber(payload[0].value)} {unit}
      </strong>
    </div>
  )
}

function isDecided(b) {
  return b.outcome === 'win' || b.outcome === 'loss' || b.outcome === 'draw'
}

/* ----------------------- Histórico local (nomes, clubes, troféus) ----------------------- */
export function useProfileHistory(player) {
  const key = player ? `brawlstats:history:${player.tag}` : null
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (!key) return
    let list = []
    try {
      list = JSON.parse(localStorage.getItem(key) || '[]')
      if (!Array.isArray(list)) list = []
    } catch {
      list = []
    }
    if (player.isLive) {
      const last = list[list.length - 1]
      const now = Date.now()
      const changed = !last || last.name !== player.name || last.club !== player.club
      const stale = last && now - last.t > 30 * 60 * 1000 && last.trophies !== player.trophies
      if (changed || stale) {
        list = [
          ...list,
          { t: now, name: player.name, club: player.club || 'Sem clube', trophies: player.trophies },
        ].slice(-200)
        try {
          localStorage.setItem(key, JSON.stringify(list))
        } catch {
          /* ignora */
        }
      }
    }
    setHistory(list)
  }, [key, player?.isLive, player?.name, player?.club, player?.trophies]) // eslint-disable-line react-hooks/exhaustive-deps

  return history
}

/* ------------------------------- Seu Wrapped 2026 ------------------------------- */
export function Wrapped({ player, roster, battles, favoriteId, favoriteName }) {
  const wins3 = player.wins3v3
  const solo = player.winsSolo
  const duo = player.winsDuo
  const hasModes = typeof wins3 === 'number'
  let persona = 'Explorador de Brawlers'
  let personaDesc = 'Sua conta mostra um jogador que gosta de variar.'
  if (hasModes) {
    const total = wins3 + solo + duo
    if (total > 0 && wins3 / total > 0.7) {
      persona = 'Jogador de equipe'
      personaDesc = 'A maioria das suas vitórias vem do 3 vs 3.'
    } else if (total > 0 && (solo + duo) / total > 0.4) {
      persona = 'Lobo do Combate'
      personaDesc = 'Você domina o Combate, sozinho ou em dupla.'
    }
  }
  const maxed = roster.filter((b) => (b.power || 1) >= MAX_POWER).length
  const top = roster[0]

  return (
    <Section id="wrapped" icon={Sparkles} title="Seu Wrapped 2026" aside={new Date().getFullYear() + ' em resumo'}>
      <div className="pf-wrapped">
        <div className="pf-wrapped__hero">
          <img src={getBrawlerImageUrl(favoriteId)} alt={favoriteName} />
          <div>
            <small>Seu perfil em 2026</small>
            <h3>{persona}</h3>
            <p>{personaDesc}</p>
            <span className="pf-wrapped__badge">Brawler do ano: {favoriteName}</span>
          </div>
        </div>
        <div className="pf-summary__tiles">
          <Tile label="Troféus" value={formatNumber(player.trophies)} sub={`Recorde ${formatNumber(player.highestTrophies || player.trophies)}`} />
          <Tile label="Vitórias totais" value={formatNumber(player.wins)} />
          <Tile label="Brawlers" value={roster.length} sub={`${maxed} no nível máximo`} />
          <Tile label="Nível de EXP" value={player.level} sub={player.club || 'Sem clube'} />
        </div>
        {top && (
          <p className="muted pf-note">
            Seu Brawler com mais troféus é <strong>{top.name}</strong> com {formatNumber(top.trophies)}
            {battles.length ? ` e você jogou ${battles.length} partidas nas últimas sessões.` : '.'}
          </p>
        )}
      </div>
    </Section>
  )
}

/* ------------------------------- Tempo de jogo ------------------------------- */
export function TimeStats({ player, battles, loading }) {
  const timed = useMemo(() => battles.filter((b) => b.time), [battles])
  const data = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, h) => ({ h, label: `${String(h).padStart(2, '0')}h`, count: 0 }))
    timed.forEach((b) => {
      hours[b.time.getHours()].count += 1
    })
    return hours
  }, [timed])
  const weekdays = useMemo(() => {
    const names = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
    const arr = names.map((label) => ({ label, count: 0 }))
    timed.forEach((b) => {
      arr[b.time.getDay()].count += 1
    })
    return arr
  }, [timed])

  const totalSec = timed.reduce((a, b) => a + (b.duration || 0), 0)
  const durCount = timed.filter((b) => b.duration).length
  const busiest = [...data].sort((a, b) => b.count - a.count)[0]
  const span = timed.length > 1 ? timed[0].time - timed[timed.length - 1].time : 0

  return (
    <Section id="tempo" icon={Clock} title="Tempo de jogo" aside="Com base nas últimas 25 partidas">
      {!player.isLive ? (
        <p className="muted">{NEED_LIVE}</p>
      ) : loading ? (
        <p className="muted">Carregando...</p>
      ) : timed.length === 0 ? (
        <p className="muted">Sem partidas recentes para analisar.</p>
      ) : (
        <>
          <div className="pf-summary__tiles">
            <Tile label="Partidas analisadas" value={timed.length} sub={span ? `em ${Math.max(1, Math.round(span / 3600000))} h` : ''} />
            <Tile label="Tempo jogado" value={formatDuration(totalSec) || '—'} sub="soma das durações" />
            <Tile
              label="Duração média"
              value={durCount ? formatDuration(Math.round(totalSec / durCount)) : '—'}
              sub="por partida"
            />
            <Tile label="Horário mais ativo" value={busiest?.count ? busiest.label : '—'} sub={busiest?.count ? `${busiest.count} partidas` : ''} />
          </div>
          <div className="profile-pair-grid" style={{ marginTop: 16 }}>
            <div>
              <small className="muted">Partidas por hora do dia</small>
              <div className="pf-plot">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid stroke="#23233a" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" stroke="#80809a" fontSize={10} tickLine={false} axisLine={false} interval={3} />
                    <YAxis stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<SimpleTooltip unit="partidas" />} cursor={{ fill: 'rgba(124,58,237,0.12)' }} />
                    <Bar dataKey="count" fill={BAR_PURPLE} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <small className="muted">Partidas por dia da semana</small>
              <div className="pf-plot">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekdays} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid stroke="#23233a" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<SimpleTooltip unit="partidas" />} cursor={{ fill: 'rgba(56,189,248,0.12)' }} />
                    <Bar dataKey="count" fill={BAR_BLUE} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </Section>
  )
}

/* --------------------------------- Progresso (resumo) --------------------------------- */
export function ProgressOverview({ player, roster }) {
  const n = roster.length
  const perBrawler = coinsToMax(1)
  const remaining = roster.reduce((a, b) => a + coinsToMax(b.power), 0)
  const total = n * perBrawler
  const done = total - remaining
  const maxed = roster.filter((b) => (b.power || 1) >= MAX_POWER).length
  const rows = [
    { label: 'Moedas investidas', cur: done, max: total, fmt: formatNumber },
    { label: 'Brawlers no nível máximo', cur: maxed, max: n, fmt: formatNumber },
    {
      label: 'Troféus vs recorde',
      cur: player.trophies || 0,
      max: Math.max(player.highestTrophies || 0, player.trophies || 0),
      fmt: formatNumber,
    },
  ]
  if (roster.some((b) => b.gadgets || b.starPowers)) {
    rows.push({
      label: 'Brawlers com acessório (nv. 7+)',
      cur: roster.filter((b) => b.gadgets > 0).length,
      max: roster.filter((b) => (b.power || 1) >= 7).length || 1,
      fmt: formatNumber,
    })
  }
  return (
    <article className="card">
      <div className="card__header">
        <h2>
          <TrendingUp size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Progresso da conta
        </h2>
        {n ? <span className="muted">{formatNumber(remaining)} moedas para maximizar</span> : null}
      </div>
      {n === 0 ? (
        <p className="muted">Sem Brawlers neste perfil.</p>
      ) : (
        <div className="pf-bars">
          {rows.map((r) => {
            const pct = r.max > 0 ? Math.min(100, (r.cur / r.max) * 100) : 0
            return (
              <div key={r.label} className="pf-bars__row">
                <div className="pf-bars__label">
                  <span>{r.label}</span>
                  <strong className="mono">
                    {r.fmt(r.cur)} / {r.fmt(r.max)} <small className="muted">({formatPercent(pct)})</small>
                  </strong>
                </div>
                <div className="progress">
                  <span style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </article>
  )
}

const BRACKETS = [
  { label: '0-299', min: 0, max: 299 },
  { label: '300-499', min: 300, max: 499 },
  { label: '500-749', min: 500, max: 749 },
  { label: '750-999', min: 750, max: 999 },
  { label: '1000+', min: 1000, max: Infinity },
]

export function TrophyStats({ player, roster, history }) {
  const top10 = useMemo(
    () => [...roster].sort((a, b) => (b.trophies || 0) - (a.trophies || 0)).slice(0, 10).map((b) => ({ label: b.name, name: b.name, value: b.trophies || 0 })),
    [roster]
  )
  const brackets = useMemo(
    () => BRACKETS.map((r) => ({ label: r.label, value: roster.filter((b) => (b.trophies || 0) >= r.min && (b.trophies || 0) <= r.max).length })),
    [roster]
  )
  const avg = roster.length ? roster.reduce((a, b) => a + (b.trophies || 0), 0) / roster.length : 0
  const k = roster.filter((b) => (b.trophies || 0) >= 1000).length
  const series = history.map((h) => ({
    label: new Date(h.t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    value: h.trophies,
  }))

  return (
    <Section id="trofeus" icon={Trophy} title="Resumo de troféus" aside={`${formatNumber(player.trophies)} troféus`}>
      {roster.length === 0 ? (
        <p className="muted">Sem Brawlers neste perfil.</p>
      ) : (
        <>
          <div className="pf-summary__tiles">
            <Tile label="Média por Brawler" value={formatNumber(Math.round(avg))} />
            <Tile label="Brawlers com 1000+" value={k} sub={formatPercent((k / roster.length) * 100)} />
            <Tile label="Mais troféus" value={top10[0]?.name} sub={`${formatNumber(top10[0]?.value)} troféus`} />
            <Tile label="Recorde da conta" value={formatNumber(player.highestTrophies || player.trophies)} />
          </div>
          <div className="profile-pair-grid" style={{ marginTop: 16 }}>
            <div>
              <small className="muted">Top 10 Brawlers por troféus</small>
              <div className="pf-plot" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={top10} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }}>
                    <CartesianGrid stroke="#23233a" strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" stroke="#80809a" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="name" stroke="#80809a" fontSize={11} tickLine={false} axisLine={false} width={80} />
                    <Tooltip content={<SimpleTooltip unit="troféus" />} cursor={{ fill: 'rgba(124,58,237,0.12)' }} />
                    <Bar dataKey="value" fill={BAR_PURPLE} radius={[0, 2, 2, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <small className="muted">Brawlers por faixa de troféus</small>
              <div className="pf-plot" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={brackets} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#23233a" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" stroke="#80809a" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<SimpleTooltip unit="Brawlers" />} cursor={{ fill: 'rgba(56,189,248,0.12)' }} />
                    <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                      {brackets.map((b, i) => (
                        <Cell key={b.label} fill={i === brackets.length - 1 ? BAR_BLUE : BAR_PURPLE} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <small className="muted">Evolução de troféus (registrada neste navegador)</small>
            {series.length < 2 ? (
              <p className="muted pf-note">
                O histórico começa a ser gravado quando você abre este perfil. Volte mais tarde para ver a evolução.
              </p>
            ) : (
              <div className="pf-plot">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="pfTrophyFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9333EA" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#9333EA" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#23233a" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                    <Tooltip content={<SimpleTooltip unit="troféus" />} />
                    <Area type="monotone" dataKey="value" stroke="#9333EA" strokeWidth={2} fill="url(#pfTrophyFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}
    </Section>
  )
}

/* -------------------------------------- Última atividade -------------------------------------- */
export function LastSession({ player, battles, loading }) {
  const session = useMemo(() => {
    const timed = battles.filter((b) => b.time).sort((a, b) => b.time - a.time)
    if (!timed.length) return null
    const group = [timed[0]]
    for (let i = 1; i < timed.length; i += 1) {
      if (group[group.length - 1].time - timed[i].time <= 30 * 60 * 1000) group.push(timed[i])
      else break
    }
    const decided = group.filter(isDecided)
    const wins = decided.filter((b) => b.outcome === 'win').length
    const brawlers = [...new Map(group.filter((b) => b.brawlerId).map((b) => [b.brawlerId, b])).values()]
    return {
      group,
      start: group[group.length - 1].time,
      end: group[0].time,
      wins,
      losses: decided.filter((b) => b.outcome === 'loss').length,
      draws: decided.filter((b) => b.outcome === 'draw').length,
      net: group.reduce((a, b) => a + (b.trophyChange || 0), 0),
      brawlers,
    }
  }, [battles])

  const fmt = (d) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  return (
    <Section id="sessao" icon={Timer} title="Última atividade" aside={session ? formatTimeAgo(session.end) : null}>
      {!player.isLive ? (
        <p className="muted">{NEED_LIVE}</p>
      ) : loading ? (
        <p className="muted">Carregando...</p>
      ) : !session ? (
        <p className="muted">Nenhuma sessão recente encontrada.</p>
      ) : (
        <>
          <div className="pf-summary__tiles">
            <Tile label="Horário" value={`${fmt(session.start)} – ${fmt(session.end)}`} sub={session.start.toLocaleDateString('pt-BR')} />
            <Tile label="Partidas" value={session.group.length} sub={`${session.wins}V · ${session.losses}D${session.draws ? ` · ${session.draws}E` : ''}`} />
            <Tile
              label="Troféus"
              value={formatSigned(session.net)}
              tone={session.net > 0 ? 'pos' : session.net < 0 ? 'neg' : ''}
              sub="nesta sessão"
            />
            <Tile label="Brawlers usados" value={session.brawlers.length} />
          </div>
          <div className="pf-chips" style={{ marginTop: 12 }}>
            {session.brawlers.map((b) => (
              <span key={b.brawlerId} className="pf-chip">
                <img src={getBrawlerImageUrl(b.brawlerId)} alt={b.brawlerName} loading="lazy" />
                {b.brawlerName}
              </span>
            ))}
          </div>
          <p className="muted pf-note">Uma sessão agrupa partidas com menos de 30 minutos entre si.</p>
        </>
      )}
    </Section>
  )
}

/* ------------------------------------ Ícone do perfil ------------------------------------ */
export function ProfileImage({ player, showToast }) {
  const url = getProfileIconUrl(player.iconId)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      showToast('Link da imagem copiado!')
    } catch {
      showToast('Não foi possível copiar automaticamente.')
    }
  }
  return (
    <Section id="imagem" icon={ImageIcon} title="Ícone do perfil" aside={`ID ${player.iconId || 28000000}`}>
      <div className="pf-image">
        <Avatar name={player.name} iconId={player.iconId} color={player.color} size={160} />
        <div className="pf-image__info">
          <strong>{player.name}</strong>
          <small className="muted mono">{url}</small>
          <div className="pf-image__actions">
            <button type="button" className="btn btn--small" onClick={copy}>
              <Copy size={14} /> Copiar link
            </button>
            <a className="btn btn--small" href={url} target="_blank" rel="noreferrer">
              <ExternalLink size={14} /> Abrir imagem
            </a>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* -------------------------------------- Mapas em rotação -------------------------------------- */
function mapRecords(battles) {
  const map = new Map()
  battles.forEach((b) => {
    const cur = map.get(b.map) || { name: b.map, raw: b.rawMode, n: 0, w: 0, l: 0, net: 0 }
    cur.n += 1
    if (b.outcome === 'win') cur.w += 1
    if (b.outcome === 'loss') cur.l += 1
    cur.net += b.trophyChange || 0
    map.set(b.map, cur)
  })
  return map
}

export function ActiveMaps({ player, battles }) {
  const [events, setEvents] = useState([])
  const [state, setState] = useState('loading')

  useEffect(() => {
    let active = true
    const loadEvents = (initial = false) => {
      if (initial) setState('loading')
      fetch('https://api.brawlify.com/v1/events', { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((data) => {
          if (!active) return
          const list = Array.isArray(data?.active) ? data.active : []
          setEvents(list.filter((e) => e?.map?.name))
          setState('done')
        })
        .catch(() => {
          if (active && initial) setState('error')
        })
    }
    loadEvents(true)
    const timer = setInterval(() => loadEvents(false), 5 * 60 * 1000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const records = useMemo(() => mapRecords(battles), [battles])
  const played = useMemo(() => [...records.values()].sort((a, b) => b.n - a.n).slice(0, 8), [records])

  return (
    <Section id="mapas" icon={MapIcon} title="Mapas em rotação" aside="Rotação atual e histórico recente">
      {state === 'loading' ? (
        <p className="muted">Carregando rotação de mapas...</p>
      ) : state === 'error' || events.length === 0 ? (
        <p className="muted">Não foi possível carregar a rotação atual de mapas agora.</p>
      ) : (
        <div className="pf-maps">
          {events.slice(0, 12).map((e, i) => {
            const rec = records.get(e.map.name)
            const mode = e.map.gameMode?.hash || e.map.gameMode?.name
            return (
              <div key={`${e.map.name}-${i}`} className="pf-map">
                {e.map.imageUrl ? <img src={e.map.imageUrl} alt={e.map.name} loading="lazy" /> : null}
                <div>
                  <strong>{e.map.name}</strong>
                  <small className="muted">
                    <FotoModo modo={mode} tamanho={14} />
                  </small>
                  <small className="pf-map__rec">
                    {rec ? `${rec.w}V · ${rec.l}D nas suas partidas` : 'Sem partidas suas aqui'}
                  </small>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {player.isLive && played.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <small className="muted">Mapas que você jogou recentemente</small>
          <div className="pf-list" style={{ marginTop: 6 }}>
            {played.map((m) => (
              <div key={m.name} className="pf-list__row">
                <div className="pf-list__main">
                  <strong>{m.name}</strong>
                  <small className="muted">
                    <FotoModo modo={m.raw} tamanho={14} />
                  </small>
                </div>
                <span className="mono" style={{ fontSize: '0.8rem' }}>
                  {m.n} partidas · {m.w}V/{m.l}D
                </span>
                <span
                  className="mono pf-record-val"
                  style={{ color: m.net > 0 ? '#4ade80' : m.net < 0 ? '#f87171' : '#94a3b8' }}
                >
                  {formatSigned(m.net)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Section>
  )
}

/* ------------------------------------------ Modos ------------------------------------------ */
export function ModeStats({ player, battles, loading, wins }) {
  const rows = useMemo(() => {
    const map = new Map()
    battles.forEach((b) => {
      const cur = map.get(b.rawMode) || { raw: b.rawMode, n: 0, w: 0, l: 0, d: 0, net: 0, ranks: [] }
      cur.n += 1
      if (b.outcome === 'win') cur.w += 1
      if (b.outcome === 'loss') cur.l += 1
      if (b.outcome === 'draw') cur.d += 1
      if (b.outcome === 'rank' && b.rank) cur.ranks.push(b.rank)
      cur.net += b.trophyChange || 0
      map.set(b.rawMode, cur)
    })
    return [...map.values()].sort((a, b) => b.n - a.n)
  }, [battles])

  return (
    <Section id="modos" icon={Gamepad2} title="Modos">
      <div className="profile-pair-grid">
        <div>{wins}</div>
        <div>
          <small className="muted">Desempenho recente por modo</small>
          {!player.isLive ? (
            <p className="muted pf-note">{NEED_LIVE}</p>
          ) : loading ? (
            <p className="muted pf-note">Carregando...</p>
          ) : rows.length === 0 ? (
            <p className="muted pf-note">Sem partidas recentes.</p>
          ) : (
            <div className="pf-list" style={{ marginTop: 6 }}>
              {rows.map((r) => {
                const dec = r.w + r.l + r.d
                const avgRank = r.ranks.length ? r.ranks.reduce((a, b) => a + b, 0) / r.ranks.length : null
                return (
                  <div key={r.raw} className="pf-list__row">
                    <div className="pf-list__main">
                      <strong>
                        <FotoModo modo={r.raw} tamanho={16} />
                      </strong>
                      <small className="muted">
                        {r.n} partidas ·{' '}
                        {dec ? `${formatPercent((r.w / dec) * 100)} vitórias` : avgRank ? `posição média ${avgRank.toFixed(1).replace('.', ',')}` : '—'}
                      </small>
                    </div>
                    <span
                      className="mono pf-record-val"
                      style={{ color: r.net > 0 ? '#4ade80' : r.net < 0 ? '#f87171' : '#94a3b8' }}
                    >
                      {formatSigned(r.net)}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}

/* ----------------------------------- Nomes e clubes ----------------------------------- */
export function NameClubHistory({ player, history, club }) {
  const events = useMemo(() => {
    const out = []
    history.forEach((h, i) => {
      if (i === 0) {
        out.push({ t: h.t, text: `Primeiro registro: ${h.name} · ${h.club}` })
        return
      }
      const prev = history[i - 1]
      if (prev.name !== h.name) out.push({ t: h.t, text: `Nome: ${prev.name} → ${h.name}` })
      if (prev.club !== h.club) out.push({ t: h.t, text: `Clube: ${prev.club} → ${h.club}` })
    })
    return out.reverse()
  }, [history])

  return (
    <Section id="historico" icon={Users} title="Nomes e clubes" aside={player.club || 'Sem clube'}>
      <div className="profile-pair-grid">
        <div>{club}</div>
        <div>
          <small className="muted">Mudanças registradas</small>
          {!player.isLive ? (
            <p className="muted pf-note">{NEED_LIVE}</p>
          ) : events.length === 0 ? (
            <p className="muted pf-note">Nenhum registro ainda.</p>
          ) : (
            <div className="pf-list" style={{ marginTop: 6 }}>
              {events.slice(0, 15).map((e, i) => (
                <div key={i} className="pf-list__row">
                  <div className="pf-list__main">
                    <strong style={{ fontWeight: 600 }}>{e.text}</strong>
                    <small className="muted">{new Date(e.t).toLocaleString('pt-BR')}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="muted pf-note">
            A API oficial não guarda o passado. O histórico é gravado neste navegador a partir da primeira vez que você abre o perfil.
          </p>
        </div>
      </div>
    </Section>
  )
}
