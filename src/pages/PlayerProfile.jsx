import StatIcon, { GameIcon } from '../components/profile/StatIcon'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Trophy, History, RefreshCw } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatNumber, formatPercent, formatSigned, formatTimeAgo, formatDuration } from '../utils/format'
import { fetchPlayerBattlelog, getBrawlerImageUrl } from '../services/brawlApi'
import Avatar from '../components/Avatar'
import FotoModo from '../components/FotoModo'
import {
  WinsByMode,
  BattleSummary,
  PowerDistribution,
  UpgradeList,
  PersonalRecords,
  ClubCard,
  RosterBadges,
} from '../components/profile/ProfileExtras'
import {
  Wrapped,
  TimeStats,
  ProgressOverview,
  TrophyStats,
  LastSession,
  ProfileImage,
  ActiveMaps,
  ModeStats,
  NameClubHistory,
  useProfileHistory,
} from '../components/profile/ProfileSections'
import { HeroCards, ProfileInfoCard } from '../components/profile/ProfileHero'
import { BrawlerQuiz, Faq } from '../components/profile/ProfileGames'

const SECTIONS = [
  { id: 'perfil', label: 'Perfil', icon: 'profile' },
  { id: 'wrapped', label: 'Seu Wrapped 2026', icon: 'bling' },
  { id: 'tempo', label: 'Tempo de jogo', icon: 'clock' },
  { id: 'progresso', label: 'Progresso', icon: 'trophy' },
  { id: 'melhorar', label: 'Perto de subir', icon: 'power' },
  { id: 'recordes', label: 'Melhores marcas', icon: 'star' },
  { id: 'trofeus', label: 'Resumo de troféus', icon: 'trophy' },
  { id: 'brawlers', label: 'Brawlers', icon: 'brawlers' },
  { id: 'sessao', label: 'Última atividade', icon: 'clock' },
  { id: 'batalhas', label: 'Histórico de batalhas', icon: 'battles' },
  { id: 'imagem', label: 'Ícone do perfil', icon: 'profile' },
  { id: 'mapas', label: 'Mapas em rotação', icon: 'map' },
  { id: 'modos', label: 'Modos', icon: 'solo' },
  { id: 'historico', label: 'Nomes e clubes', icon: 'club' },
  { id: 'quiz', label: 'Qual Brawler combina com você?', icon: 'puzzle' },
  { id: 'pesquisa', label: 'Pesquisa', icon: 'tag', to: '/jogadores' },
  { id: 'faq', label: 'Dúvidas frequentes', icon: 'help' },
]

export default function PlayerProfile() {
  const { tag: routeTag } = useParams()
  const { players, brawlers, searchPlayerByTag, loadingApi, showToast, trackedTags, toggleTracked } = useApp()

  const [activeSection, setActiveSection] = useState('perfil')
  const [rosterQuery, setRosterQuery] = useState('')
  const [rosterSort, setRosterSort] = useState('trophies')
  const [battles, setBattles] = useState([])
  const [loadingBattles, setLoadingBattles] = useState(false)
  const [battleError, setBattleError] = useState('')
  const [showAllBattles, setShowAllBattles] = useState(false)

  const cleanTag = (routeTag || '').replace(/^#/, '').toUpperCase()

  const player = useMemo(
    () =>
      players.find(
        (p) =>
          p.tag.replace(/^#/, '').toUpperCase() === cleanTag ||
          p.id.toUpperCase() === cleanTag
      ) || null,
    [players, cleanTag]
  )

  useEffect(() => {
    if (!player && cleanTag && !loadingApi) {
      searchPlayerByTag(`#${cleanTag}`)
    }
  }, [player, cleanTag, loadingApi, searchPlayerByTag])

  useEffect(() => {
    if (!player?.isLive) {
      setBattles([])
      setBattleError('')
      return undefined
    }
    let active = true
    setLoadingBattles(true)
    setBattleError('')
    fetchPlayerBattlelog(player.tag)
      .then((list) => {
        if (active) setBattles(list)
      })
      .catch((err) => {
        if (active) setBattleError(err.message)
      })
      .finally(() => {
        if (active) setLoadingBattles(false)
      })
    return () => {
      active = false
    }
  }, [player?.isLive, player?.tag])

  const history = useProfileHistory(player)

  const filteredRoster = useMemo(() => {
    const raw = Array.isArray(player?.brawlerRoster) ? player.brawlerRoster : []
    const q = rosterQuery.trim().toLowerCase()
    const list = q ? raw.filter((b) => b.name.toLowerCase().includes(q)) : [...raw]
    if (rosterSort === 'power') {
      return list.sort((a, b) => (b.power || 0) - (a.power || 0) || (b.trophies || 0) - (a.trophies || 0))
    }
    if (rosterSort === 'name') {
      return list.sort((a, b) => a.name.localeCompare(b.name))
    }
    return list.sort((a, b) => (b.trophies || 0) - (a.trophies || 0))
  }, [player?.brawlerRoster, rosterQuery, rosterSort])

  useEffect(() => {
    if (!player) return undefined
    const els = SECTIONS.map((sec) => document.getElementById(`sec-${sec.id}`)).filter(Boolean)
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveSection(visible[0].target.id.replace('sec-', ''))
      },
      { rootMargin: '-10% 0px -70% 0px' }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [player])

  const copyTag = async () => {
    if (!player) return
    try {
      await navigator.clipboard.writeText(player.tag)
      showToast(`TAG ${player.tag} copiada!`)
    } catch {
      showToast('Não foi possível copiar automaticamente.')
    }
  }

  if (!player) {
    return (
      <div className="page">
        <Link to="/jogadores" className="btn btn--ghost btn--small" style={{ width: 'fit-content' }}>
          <ArrowLeft size={15} /> Voltar para Jogadores
        </Link>
        <div className="card" style={{ padding: 24 }}>
          <h2>{loadingApi ? `Buscando #${cleanTag} na API...` : `Perfil #${cleanTag} não carregado`}</h2>
          <p className="muted" style={{ marginTop: 6 }}>
            Verifique se o seu token está configurado no arquivo <code>.env</code> e clique para tentar novamente.
          </p>
          <button
            type="button"
            className="btn btn--primary"
            style={{ marginTop: 14 }}
            disabled={loadingApi}
            onClick={() => searchPlayerByTag(`#${cleanTag}`)}
          >
            <RefreshCw size={15} /> {loadingApi ? 'Buscando...' : 'Buscar na API'}
          </button>
        </div>
      </div>
    )
  }

  const favorite = brawlers.find((b) => b.id === player.favoriteBrawler)
  const favoriteId = favorite?.id || player.favoriteBrawler || 16000000
  const favoriteName = favorite?.name || player.favoriteBrawlerName || 'Shelly'
  const topBrawler = filteredRoster[0]

  const roster = Array.isArray(player.brawlerRoster) ? player.brawlerRoster : []
  const visibleBattles = showAllBattles ? battles : battles.slice(0, 10)

  const scrollTo = (id) => {
    setActiveSection(id)
    const el = document.getElementById(`sec-${id}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="profile-layout">
      <aside className="profile-sidebar">
        <Link to="/jogadores" className="profile-sidebar__back">
          <ArrowLeft size={15} /> Jogadores
        </Link>
        <nav className="profile-sidebar__nav" aria-label="Seções do perfil">
          {SECTIONS.map((sec) => sec.to ? (
            <Link key={sec.id} to={sec.to} className="profile-sidebar__link">
              <StatIcon name={sec.icon} size={18} />
              <span>{sec.label}</span>
            </Link>
          ) : (
            <button
              key={sec.id}
              type="button"
              className={`profile-sidebar__link ${activeSection === sec.id ? 'is-active' : ''}`}
              onClick={() => scrollTo(sec.id)}
            >
              <StatIcon name={sec.icon} size={18} />
              <span>{sec.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="profile-main">
        <div className="profile-title-bar">
          <div>
            <h1>
              Perfil de <span>{player.name}</span> em Brawl Stars
            </h1>
            <p className="muted">
              {player.isLive
                ? 'Dados sincronizados em tempo real com a API oficial da Supercell.'
                : 'Perfil demonstrativo — busque uma #TAG real para dados ao vivo.'}
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--small"
            disabled={loadingApi}
            onClick={() => searchPlayerByTag(player.tag)}
          >
            <RefreshCw size={14} /> {loadingApi ? 'Atualizando...' : 'Atualizar perfil'}
          </button>
        </div>

        <HeroCards player={player} roster={roster} battles={battles} onGo={scrollTo} />

        <section id="sec-perfil-info" className="profile-overview-grid">
          <ProfileInfoCard
            player={player}
            history={history}
            tracked={trackedTags.includes(player.tag)}
            onCopyTag={copyTag}
            onToggleTracked={() => {
              const on = trackedTags.includes(player.tag)
              toggleTracked(player.tag)
              showToast(on ? 'Acompanhamento desativado.' : `Acompanhando ${player.name}!`)
            }}
          />

          <article className="card profile-highlight-card">
            <div className="card__header">
              <h2>Brawler favorito</h2>
              <span className="muted">{favoriteName}</span>
            </div>
            <div className="profile-highlight-card__visual">
              <img src={getBrawlerImageUrl(favoriteId)} alt={favoriteName} />
              <div>
                <h3>{favoriteName}</h3>
                <p className="muted">
                  Maior desempenho atual na conta de <strong>{player.name}</strong>.
                </p>
                <div className="profile-highlight-card__badge">
                  <GameIcon as={Trophy} size={18} /> {formatNumber(topBrawler?.trophies || player.trophies)} troféus
                </div>
              </div>
            </div>
          </article>
        </section>

        <Wrapped
          player={player}
          roster={roster}
          battles={battles}
          favoriteId={favoriteId}
          favoriteName={favoriteName}
        />

        <TimeStats player={player} battles={battles} loading={loadingBattles} />

        <section id="sec-progresso" className="profile-pair-grid">
          <ProgressOverview player={player} roster={roster} />
          <PowerDistribution roster={roster} />
        </section>

        <section id="sec-melhorar">
          <UpgradeList roster={roster} />
        </section>

        <section id="sec-recordes">
          <PersonalRecords player={player} roster={roster} />
        </section>


        <TrophyStats player={player} roster={roster} history={history} />

        <section id="sec-brawlers" className="card">
          <div className="card__header" style={{ flexWrap: 'wrap', gap: 10 }}>
            <h2>Brawlers ({filteredRoster.length})</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="search"
                className="input"
                style={{ height: 34 }}
                placeholder="Filtrar Brawler..."
                value={rosterQuery}
                onChange={(e) => setRosterQuery(e.target.value)}
              />
              <select
                className="input"
                style={{ height: 34 }}
                value={rosterSort}
                onChange={(e) => setRosterSort(e.target.value)}
              >
                <option value="trophies">Troféus</option>
                <option value="power">Poder</option>
                <option value="name">Nome</option>
              </select>
            </div>
          </div>

          {filteredRoster.length === 0 ? (
            <p className="muted">Nenhum Brawler encontrado neste perfil.</p>
          ) : (
            <div className="modal__roster-grid">
              {filteredRoster.map((b) => (
                <div key={b.id} className="modal__roster-item">
                  <img src={getBrawlerImageUrl(b.id)} alt={b.name} loading="lazy" />
                  <div>
                    <strong>{b.name}</strong>
                    <small>
                      {formatNumber(b.trophies)} troféus · Nv.{b.power}
                    </small>
                    <RosterBadges brawler={b} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <LastSession player={player} battles={battles} loading={loadingBattles} />

        <section id="sec-batalhas" className="card">
          <div className="card__header">
            <h2>
              <GameIcon as={History} size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
              Histórico de batalhas recentes
            </h2>
          </div>

          {!player.isLive ? (
            <p className="muted">Busque uma #TAG real na API para visualizar as últimas partidas.</p>
          ) : loadingBattles ? (
            <p className="muted">Carregando histórico de batalhas...</p>
          ) : battleError ? (
            <p className="muted">{battleError}</p>
          ) : battles.length === 0 ? (
            <p className="muted">Nenhuma partida recente encontrada.</p>
          ) : (
            <>
            <BattleSummary battles={battles} />
            <div style={{ display: 'grid', gap: 8 }}>
              {visibleBattles.map((bt) => (
                <div
                  key={bt.id}
                  className="modal__roster-item"
                  style={{ justifyContent: 'space-between', padding: '10px 12px' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {bt.brawlerId && (
                      <img src={getBrawlerImageUrl(bt.brawlerId)} alt={bt.brawlerName} loading="lazy" />
                    )}
                    <div>
                      <strong>
                        {bt.brawlerName} · <FotoModo modo={bt.rawMode || bt.mode} tamanho={16} />
                      </strong>
                      <small>
                        {bt.map} — {bt.result}
                        {bt.isStarPlayer ? <> · <StatIcon name="star" size={14} /> Melhor jogador</> : ''}
                        {bt.duration ? ` · ${formatDuration(bt.duration)}` : ''}
                        {bt.time ? ` · ${formatTimeAgo(bt.time)}` : ''}
                      </small>
                    </div>
                  </div>
                  <strong
                    className="mono"
                    style={{
                      color:
                        bt.trophyChange > 0
                          ? '#4ade80'
                          : bt.trophyChange < 0
                          ? '#f87171'
                          : '#94a3b8',
                    }}
                  >
                    {bt.trophyChange > 0 ? `+${bt.trophyChange}` : bt.trophyChange}
                  </strong>
                </div>
              ))}
            </div>
            {battles.length > 10 && (
              <button
                type="button"
                className="btn btn--ghost btn--small"
                style={{ marginTop: 12 }}
                onClick={() => setShowAllBattles((v) => !v)}
              >
                {showAllBattles ? 'Mostrar menos' : `Mostrar todas (${battles.length})`}
              </button>
            )}
            </>
          )}
        </section>

        <ProfileImage player={player} showToast={showToast} />

        <ActiveMaps player={player} battles={battles} />

        <ModeStats
          player={player}
          battles={battles}
          loading={loadingBattles}
          wins={<WinsByMode player={player} />}
        />

        <NameClubHistory player={player} history={history} club={<ClubCard player={player} />} />


        <BrawlerQuiz />

        <Faq />
      </div>
    </div>
  )
}
