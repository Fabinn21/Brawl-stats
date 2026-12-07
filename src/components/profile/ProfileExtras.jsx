import trophyIcon from '../../assets/stats/trophy.png'
import coinsIcon from '../../assets/stats/coins.png'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts'
import {
  Crown,
  Flame,
  Medal,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
  Gamepad2,
} from 'lucide-react'
import { fetchClubByTag, getBrawlerImageUrl } from '../../services/brawlApi'
import { formatNumber, formatPercent, formatSigned } from '../../utils/format'
import Avatar from '../Avatar'
import { GameIcon } from './StatIcon'
import FotoModo from '../FotoModo'

export const MAX_POWER = 11

/* Moedas necessárias para subir do nível N para N+1 (índice = nível atual). */
const COINS_TO_NEXT = { 1: 20, 2: 35, 3: 75, 4: 140, 5: 290, 6: 480, 7: 800, 8: 1250, 9: 1875, 10: 2800 }

export function coinsToNext(power) {
  return COINS_TO_NEXT[Math.max(1, power || 1)] || 0
}

export function coinsToMax(power) {
  let total = 0
  for (let p = Math.max(1, power || 1); p < MAX_POWER; p += 1) total += COINS_TO_NEXT[p] || 0
  return total
}

function CardTitle({ icon: Icon, children, aside }) {
  return (
    <div className="card__header">
      <h2>
        {Icon && <GameIcon as={Icon} size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />}
        {children}
      </h2>
      {aside ? <span className="muted">{aside}</span> : null}
    </div>
  )
}

/* ------------------------------ Vitórias por modo ------------------------------ */
export function WinsByMode({ player }) {
  const rows = [
    { key: 'wins3v3', label: '3 vs 3', value: player.wins3v3 },
    { key: 'winsSolo', label: 'Combate Solo', value: player.winsSolo },
    { key: 'winsDuo', label: 'Combate Duplo', value: player.winsDuo },
  ]
  const hasData = rows.some((r) => typeof r.value === 'number')
  const total = rows.reduce((acc, r) => acc + (r.value || 0), 0)

  return (
    <article className="card">
      <CardTitle icon={Gamepad2} aside={hasData ? `${formatNumber(total)} no total` : null}>
        Vitórias por modo
      </CardTitle>
      {!hasData ? (
        <p className="muted">Busque uma #TAG real na API para ver as vitórias por modo.</p>
      ) : (
        <div className="pf-bars">
          {rows.map((r) => {
            const pct = total > 0 ? ((r.value || 0) / total) * 100 : 0
            return (
              <div key={r.key} className="pf-bars__row">
                <div className="pf-bars__label">
                  <span>{r.label}</span>
                  <strong className="mono">
                    {formatNumber(r.value || 0)} <small className="muted">({formatPercent(pct)})</small>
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

/* ------------------------- Resumo das batalhas recentes ------------------------- */
export function BattleSummary({ battles }) {
  const summary = useMemo(() => {
    const team = battles.filter((b) => ['win', 'loss', 'draw'].includes(b.outcome))
    const wins = team.filter((b) => b.outcome === 'win').length
    const losses = team.filter((b) => b.outcome === 'loss').length
    const draws = team.filter((b) => b.outcome === 'draw').length
    const ranked = battles.filter((b) => b.outcome === 'rank' && b.rank)
    const avgRank = ranked.length ? ranked.reduce((a, b) => a + b.rank, 0) / ranked.length : null
    const net = battles.reduce((a, b) => a + (b.trophyChange || 0), 0)
    const stars = battles.filter((b) => b.isStarPlayer).length

    let streak = 0
    let streakType = ''
    for (const b of battles) {
      if (!['win', 'loss'].includes(b.outcome)) continue
      if (!streakType) streakType = b.outcome
      if (b.outcome !== streakType) break
      streak += 1
    }

    const byBrawler = new Map()
    const byMode = new Map()
    battles.forEach((b) => {
      if (b.brawlerId) {
        const cur = byBrawler.get(b.brawlerId) || { id: b.brawlerId, name: b.brawlerName, count: 0 }
        cur.count += 1
        byBrawler.set(b.brawlerId, cur)
      }
      const m = byMode.get(b.rawMode) || { raw: b.rawMode, name: b.mode, count: 0 }
      m.count += 1
      byMode.set(b.rawMode, m)
    })

    return {
      total: battles.length,
      wins,
      losses,
      draws,
      decided: team.length,
      winRate: team.length ? (wins / team.length) * 100 : null,
      avgRank,
      net,
      stars,
      streak,
      streakType,
      topBrawlers: [...byBrawler.values()].sort((a, b) => b.count - a.count).slice(0, 4),
      topModes: [...byMode.values()].sort((a, b) => b.count - a.count).slice(0, 4),
    }
  }, [battles])

  if (!battles.length) return null

  const tiles = [
    {
      label: 'Vitórias recentes',
      value: summary.winRate === null ? '—' : formatPercent(summary.winRate),
      sub: `${summary.wins}V · ${summary.losses}D${summary.draws ? ` · ${summary.draws}E` : ''}`,
      icon: Target,
    },
    {
      label: 'Troféus (últimas partidas)',
      value: formatSigned(summary.net),
      sub: `em ${summary.total} partidas`,
      icon: TrendingUp,
      tone: summary.net > 0 ? 'pos' : summary.net < 0 ? 'neg' : '',
    },
    {
      label: 'Sequência atual',
      value: summary.streak ? `${summary.streak} ${summary.streakType === 'win' ? 'vitórias' : 'derrotas'}` : '—',
      sub: summary.streakType === 'win' ? 'em alta' : summary.streakType === 'loss' ? 'em baixa' : 'sem dados',
      icon: Flame,
      tone: summary.streakType === 'win' ? 'pos' : summary.streakType === 'loss' ? 'neg' : '',
    },
    {
      label: 'Melhor jogador',
      value: summary.stars,
      sub: summary.avgRank ? `Combate: posição média ${summary.avgRank.toFixed(1).replace('.', ',')}` : 'Partidas como destaque',
      icon: Star,
    },
  ]

  return (
    <div className="pf-summary">
      <div className="pf-summary__tiles">
        {tiles.map((t) => (
          <div key={t.label} className="pf-tile">
            <small className="muted">{t.label}</small>
            <strong className={t.tone ? `pf-tile__value pf-tile__value--${t.tone}` : 'pf-tile__value'}>
              <GameIcon as={t.icon} size={15} /> {t.value}
            </strong>
            <span>{t.sub}</span>
          </div>
        ))}
      </div>

      <div className="pf-form" aria-label="Resultados das últimas partidas">
        {battles.map((b) => (
          <span
            key={b.id}
            className={`pf-form__dot pf-form__dot--${b.outcome}`}
            title={`${b.mode} · ${b.map} · ${b.result}`}
          />
        ))}
      </div>

      <div className="pf-summary__lists">
        <div>
          <small className="muted">Brawlers mais usados</small>
          <div className="pf-chips">
            {summary.topBrawlers.map((b) => (
              <span key={b.id} className="pf-chip">
                <img src={getBrawlerImageUrl(b.id)} alt={b.name} loading="lazy" />
                {b.name} <strong>×{b.count}</strong>
              </span>
            ))}
          </div>
        </div>
        <div>
          <small className="muted">Modos mais jogados</small>
          <div className="pf-chips">
            {summary.topModes.map((m) => (
              <span key={m.raw} className="pf-chip">
                <FotoModo modo={m.raw} tamanho={16} /> <strong>×{m.count}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ----------------------------- Distribuição de poder ----------------------------- */
function PowerTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="chart-tooltip">
      <span>Nível de poder {p.level}</span>
      <strong>{p.count} Brawlers</strong>
    </div>
  )
}

export function PowerDistribution({ roster }) {
  const data = useMemo(() => {
    const counts = Array.from({ length: MAX_POWER }, (_, i) => ({ level: i + 1, count: 0 }))
    roster.forEach((b) => {
      const lvl = Math.min(MAX_POWER, Math.max(1, b.power || 1))
      counts[lvl - 1].count += 1
    })
    return counts
  }, [roster])

  const maxed = roster.filter((b) => (b.power || 1) >= MAX_POWER).length
  const avg = roster.length ? roster.reduce((a, b) => a + (b.power || 1), 0) / roster.length : 0

  return (
    <article className="card">
      <CardTitle icon={Zap} aside={roster.length ? `${maxed} no nível máximo` : null}>
        Distribuição de poder
      </CardTitle>
      {roster.length === 0 ? (
        <p className="muted">Sem Brawlers neste perfil.</p>
      ) : (
        <>
          <div className="pf-plot">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#23233a" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="level" stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<PowerTooltip />} cursor={{ fill: 'rgba(124,58,237,0.12)' }} />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {data.map((d) => (
                    <Cell key={d.level} fill={d.level === MAX_POWER ? '#38bdf8' : '#9333EA'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="muted pf-note">
            Nível médio <strong className="mono">{avg.toFixed(1).replace('.', ',')}</strong> ·{' '}
            {formatPercent((maxed / roster.length) * 100)} dos Brawlers no nível {MAX_POWER}
          </p>
        </>
      )}
    </article>
  )
}

/* ------------------------------- Perto de subir ------------------------------- */
export function UpgradeList({ roster }) {
  const list = useMemo(
    () =>
      roster
        .filter((b) => (b.power || 1) < MAX_POWER)
        .sort((a, b) => (b.power || 1) - (a.power || 1) || (b.trophies || 0) - (a.trophies || 0))
        .slice(0, 8),
    [roster]
  )
  const totalCoins = useMemo(
    () => roster.reduce((acc, b) => acc + coinsToMax(b.power), 0),
    [roster]
  )

  return (
    <article className="card">
      <CardTitle icon={TrendingUp} aside={roster.length ? `${formatNumber(totalCoins)} moedas para maximizar tudo` : null}>
        Perto de subir
      </CardTitle>
      {list.length === 0 ? (
        <p className="muted">
          {roster.length ? 'Todos os Brawlers já estão no nível máximo!' : 'Sem Brawlers neste perfil.'}
        </p>
      ) : (
        <div className="pf-list">
          {list.map((b) => (
            <div key={b.id} className="pf-list__row">
              <img src={getBrawlerImageUrl(b.id)} alt={b.name} loading="lazy" />
              <div className="pf-list__main">
                <strong>{b.name}</strong>
                <small className="muted">
                  Nv.{b.power} → Nv.{MAX_POWER} · {formatNumber(b.trophies)} troféus
                </small>
              </div>
              <span className="pf-coins mono"><img src={coinsIcon} alt="" />{formatNumber(coinsToMax(b.power))}</span>
            </div>
          ))}
        </div>
      )}
    </article>
  )
}

/* ---------------------------------- Recordes ---------------------------------- */
export function PersonalRecords({ player, roster }) {
  const recordTrophySrc = trophyIcon

  const top = useMemo(
    () =>
      [...roster]
        .sort((a, b) => (b.highestTrophies || 0) - (a.highestTrophies || 0))
        .slice(0, 5),
    [roster]
  )
  const gap = Math.max(0, (player.highestTrophies || 0) - (player.trophies || 0))
  const totals = useMemo(
    () =>
      roster.reduce(
        (acc, b) => ({
          gadgets: acc.gadgets + (b.gadgets || 0),
          starPowers: acc.starPowers + (b.starPowers || 0),
          gears: acc.gears + (b.gears || 0),
          hyperCharges: acc.hyperCharges + (b.hyperCharges || 0),
        }),
        { gadgets: 0, starPowers: 0, gears: 0, hyperCharges: 0 }
      ),
    [roster]
  )
  const hasGear = Object.values(totals).some((v) => v > 0)

  return (
    <article className="card">
      <CardTitle icon={Medal} aside={`${formatNumber(gap)} troféus do recorde`}>
        Melhores marcas
      </CardTitle>

      <div className="pf-records">
        <div className="pf-records__hero">
          <img
            src={recordTrophySrc}
            alt="Troféu Brawl Stars"
            width={22}
            height={22}
            style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
          />
          <div>
            <small className="muted">Recorde de troféus</small>
            <strong className="mono">{formatNumber(player.highestTrophies || player.trophies)}</strong>
          </div>
        </div>

        {top.length > 0 && (
          <div className="pf-list">
            {top.map((b, i) => (
              <div key={b.id} className="pf-list__row">
                <span className="pf-list__pos mono">{i + 1}</span>
                <img src={getBrawlerImageUrl(b.id)} alt={b.name} loading="lazy" />
                <div className="pf-list__main">
                  <strong>{b.name}</strong>
                </div>
                <span className="mono pf-record-val">{formatNumber(b.highestTrophies)}</span>
              </div>
            ))}
          </div>
        )}

        {hasGear && (
          <div className="pf-gear">
            <div><strong className="mono">{totals.gadgets}</strong><small className="muted">Acessórios</small></div>
            <div><strong className="mono">{totals.starPowers}</strong><small className="muted">Poderes de Estrela</small></div>
            <div><strong className="mono">{totals.gears}</strong><small className="muted">Engrenagens</small></div>
            <div><strong className="mono">{totals.hyperCharges}</strong><small className="muted">Hipercargas</small></div>
          </div>
        )}
      </div>
    </article>
  )
}

/* ----------------------------------- Clube ----------------------------------- */
const CLUB_ROLE = {
  president: 'Presidente',
  vicePresident: 'Vice-presidente',
  senior: 'Sênior',
  member: 'Membro',
}
const CLUB_TYPE = { open: 'Aberto', inviteOnly: 'Só por convite', closed: 'Fechado' }

export function ClubCard({ player }) {
  const [club, setClub] = useState(null)
  const [state, setState] = useState('idle')

  useEffect(() => {
    if (!player.isLive || !player.clubTag) {
      setClub(null)
      setState('idle')
      return undefined
    }
    let active = true
    setState('loading')
    fetchClubByTag(player.clubTag)
      .then((data) => {
        if (!active) return
        setClub(data)
        setState('done')
      })
      .catch(() => {
        if (active) setState('error')
      })
    return () => {
      active = false
    }
  }, [player.isLive, player.clubTag])

  const members = useMemo(
    () => (Array.isArray(club?.members) ? [...club.members].sort((a, b) => b.trophies - a.trophies) : []),
    [club]
  )

  return (
    <article className="card">
      <CardTitle icon={Users} aside={player.club || 'Sem clube'}>
        Clube
      </CardTitle>
      {!player.isLive || !player.clubTag ? (
        <p className="muted">
          {player.club && player.club !== 'Sem clube'
            ? 'Busque uma #TAG real na API para ver os detalhes do clube.'
            : 'Este jogador não está em nenhum clube.'}
        </p>
      ) : state === 'loading' ? (
        <p className="muted">Carregando clube...</p>
      ) : state === 'error' || !club ? (
        <p className="muted">Não foi possível carregar os dados do clube.</p>
      ) : (
        <>
          <div className="pf-club__stats">
            <div><small className="muted">Troféus</small><strong className="mono">{formatNumber(club.trophies)}</strong></div>
            <div><small className="muted">Membros</small><strong className="mono">{members.length}/30</strong></div>
            <div><small className="muted">Mínimo</small><strong className="mono">{formatNumber(club.requiredTrophies || 0)}</strong></div>
            <div><small className="muted">Tipo</small><strong>{CLUB_TYPE[club.type] || club.type || '—'}</strong></div>
          </div>
          {club.description ? <p className="muted pf-note">{club.description}</p> : null}
          <div className="pf-list">
            {members.slice(0, 6).map((m, i) => {
              const clean = String(m.tag || '').replace(/^#/, '')
              return (
                <div key={m.tag} className="pf-list__row">
                  <span className="pf-list__pos mono">{i + 1}</span>
                  <Avatar name={m.name} iconId={m.icon?.id} size={32} />
                  <div className="pf-list__main">
                    <Link to={`/perfil/${clean}`}>
                      <strong>{m.name}</strong>
                    </Link>
                    <small className="muted">{CLUB_ROLE[m.role] || m.role}</small>
                  </div>
                  <span className="mono pf-record-val">{formatNumber(m.trophies)}</span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </article>
  )
}

/* ------------------------ Selos extras para o roster ------------------------ */
export function RosterBadges({ brawler }) {
  const parts = [
    brawler.gadgets ? `${brawler.gadgets} acessório${brawler.gadgets > 1 ? 's' : ''}` : null,
    brawler.starPowers ? `${brawler.starPowers} P. estelar${brawler.starPowers > 1 ? 'es' : ''}` : null,
    brawler.gears ? `${brawler.gears} engrenagem${brawler.gears > 1 ? 's' : ''}` : null,
    brawler.hyperCharges ? 'hipercarga' : null,
  ].filter(Boolean)
  const record = brawler.highestTrophies || 0
  return (
    <small className="pf-roster-extra">
      Recorde {formatNumber(record)} · Rank {brawler.rank || 1}
      {parts.length ? ` · ${parts.join(' · ')}` : ''}
    </small>
  )
}
