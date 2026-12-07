import { useMemo } from 'react'
import { ChevronRight, Copy } from 'lucide-react'
import { getBrawlerImageUrl } from '../../services/brawlApi'
import { formatNumber, formatPercent, formatCompact, formatTimeAgo } from '../../utils/format'
import Avatar from '../Avatar'
import StatIcon from './StatIcon'
import { MAX_POWER, coinsToMax, coinsToNext } from './ProfileExtras'

/* ------------------------------ Cards do topo ------------------------------ */
function HeroCard({ title, icon, image, value, sub, onClick }) {
  return (
    <button type="button" className="hero-card" onClick={onClick}>
      <div className="hero-card__body">
        <span className="hero-card__title">{title}</span>
        <strong className="hero-card__value">
          {image ? <img src={image} alt="" loading="lazy" /> : icon ? <StatIcon name={icon} size={20} /> : null}
          <span>{value}</span>
        </strong>
        <span className="hero-card__sub">{sub}</span>
      </div>
      <div className="hero-card__foot">
        <ChevronRight size={14} />
      </div>
    </button>
  )
}

export function HeroCards({ player, roster, battles, onGo }) {
  const cards = useMemo(() => {
    const decided = battles.filter((b) => ['win', 'loss', 'draw'].includes(b.outcome))
    const wr = decided.length ? (decided.filter((b) => b.outcome === 'win').length / decided.length) * 100 : player.winRate

    const upgrade = [...roster]
      .filter((b) => (b.power || 1) < MAX_POWER)
      .sort((a, b) => (b.power || 1) - (a.power || 1) || (b.trophies || 0) - (a.trophies || 0))[0]

    const maps = new Map()
    battles.forEach((b) => {
      const m = maps.get(b.map) || { name: b.map, n: 0, w: 0, d: 0 }
      m.n += 1
      if (['win', 'loss', 'draw'].includes(b.outcome)) m.d += 1
      if (b.outcome === 'win') m.w += 1
      maps.set(b.map, m)
    })
    const topMap = [...maps.values()].sort((a, b) => b.n - a.n)[0]

    const under = [...roster]
      .filter((b) => (b.power || 1) >= 9)
      .sort((a, b) => (a.trophies || 0) - (b.trophies || 0))
      .slice(0, 2)

    const total = roster.length * coinsToMax(1)
    const done = total - roster.reduce((a, b) => a + coinsToMax(b.power), 0)

    return { wr, upgrade, topMap, under, total, done }
  }, [player, roster, battles])

  return (
    <section id="sec-perfil" className="hero-cards">
      <HeroCard
        title="Histórico de batalhas"
        icon="battles"
        value={formatPercent(cards.wr)}
        sub="Taxa de vitória"
        onClick={() => onGo('batalhas')}
      />
      <HeroCard
        title="Perto de subir"
        image={cards.upgrade ? getBrawlerImageUrl(cards.upgrade.id) : null}
        icon={cards.upgrade ? null : 'coins'}
        value={cards.upgrade ? cards.upgrade.name : 'Tudo no máximo'}
        sub={cards.upgrade ? <><StatIcon name="coins" size={13} /> {formatNumber(coinsToNext(cards.upgrade.power))}</> : 'Nada para melhorar'}
        onClick={() => onGo('melhorar')}
      />
      <HeroCard
        title="Mapas em rotação"
        icon="map"
        value={cards.topMap ? cards.topMap.name : 'Ver mapas'}
        sub={
          cards.topMap
            ? `${cards.topMap.n} partidas${cards.topMap.d ? ` · ${formatPercent((cards.topMap.w / cards.topMap.d) * 100)} vitórias` : ''}`
            : 'Rotação atual'
        }
        onClick={() => onGo('mapas')}
      />
      <HeroCard
        title="Brawlers"
        image={cards.under[0] ? getBrawlerImageUrl(cards.under[0].id) : null}
        icon={cards.under[0] ? null : 'brawlers'}
        value={cards.under.length ? cards.under.map((b) => b.name).join(', ') : `${roster.length}`}
        sub={cards.under.length ? 'Subestimados' : 'Desbloqueados'}
        onClick={() => onGo('brawlers')}
      />
      <HeroCard
        title="Progresso"
        icon="coins"
        value={roster.length ? `${formatCompact(cards.done)} / ${formatCompact(cards.total)}` : '—'}
        sub="Moedas para maximizar"
        onClick={() => onGo('progresso')}
      />
    </section>
  )
}

/* ------------------------------ Card do perfil ------------------------------ */
function Row({ label, children }) {
  return (
    <div className="pinfo__row">
      <span className="pinfo__label">{label}</span>
      <span className="pinfo__value">{children}</span>
    </div>
  )
}

const num = (v) => (typeof v === 'number' ? formatNumber(v) : '—')

export function ProfileInfoCard({ player, history, tracked, onToggleTracked, onCopyTag }) {
  const before = useMemo(() => {
    for (let i = history.length - 1; i >= 0; i -= 1) {
      if (history[i].name && history[i].name !== player.name) return history[i].name
    }
    return null
  }, [history, player.name])

  return (
    <article className="card pinfo">
      <h2 className="pinfo__name">{player.name}</h2>
      <Avatar name={player.name} iconId={player.iconId} color={player.color} size={64} />

      <div className="pinfo__rows">
        <Row label="Tag">
          <button type="button" className="pinfo__tag" onClick={onCopyTag} title="Copiar TAG">
            {player.tag} <Copy size={12} />
          </button>
        </Row>
        <Row label="Antes">{before || '—'}</Row>
        <Row label="Clube">
          {player.club && player.club !== 'Sem clube' ? (
            <span className="pinfo__club">
              <StatIcon name="club" size={14} /> <u>{player.club}</u>
            </span>
          ) : (
            'Sem clube'
          )}
        </Row>
        <Row label="Troféus">
          <span className="pinfo__stack">
            <span className="pinfo__line">
              <StatIcon name="trophy" size={14} /> {formatNumber(player.trophies)}
            </span>
            <span className="pinfo__line pinfo__line--sub">
              <StatIcon name="trophy" size={13} /> {formatNumber(player.highestTrophies || player.trophies)} melhor
            </span>
          </span>
        </Row>
        <Row label="Vitórias 3x3">
          <StatIcon name="wins3v3" size={14} /> {num(player.wins3v3 ?? (player.isLive ? 0 : undefined))}
        </Row>
        <Row label="Vitórias em Combate">
          <StatIcon name="solo" size={14} /> {num(player.winsSolo)} · <StatIcon name="duo" size={14} /> {num(player.winsDuo)}
        </Row>
        <Row label="Nível de EXP">
          <StatIcon name="exp" size={14} /> {player.level}
        </Row>
        {player.isLive && (
          <Row label="Desafio de campeonato">{player.qualifiedChampionship ? 'Classificado' : 'Não classificado'}</Row>
        )}
        <Row label="Acompanhamento automático">
          <span className={tracked ? 'pinfo__on' : 'pinfo__off'}>{tracked ? 'Ativo' : 'Inativo'}</span>
        </Row>
        <Row label="Última atualização">
          {player.fetchedAt ? formatTimeAgo(new Date(player.fetchedAt)) : 'dados de demonstração'}
        </Row>
      </div>

      <button type="button" className="btn btn--primary pinfo__btn" onClick={onToggleTracked} disabled={!player.isLive}>
        {tracked ? 'Parar acompanhamento' : 'Iniciar acompanhamento'}
      </button>
    </article>
  )
}
