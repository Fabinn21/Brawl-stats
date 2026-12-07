import { GameIcon } from './profile/StatIcon'
import { useEffect, useMemo, useState } from 'react'
import { X, Copy, Building2, Swords, History } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatNumber, formatSigned, formatPercent } from '../utils/format'
import { fetchPlayerBattlelog, getBrawlerImageUrl } from '../services/brawlApi'
import Avatar from './Avatar'
import FotoModo from './FotoModo'

export default function PlayerModal({ player, onClose }) {
  const { brawlers, showToast } = useApp()
  const [favImgErr, setFavImgErr] = useState(false)
  const [tab, setTab] = useState('brawlers')
  const [rosterQuery, setRosterQuery] = useState('')
  const [rosterSort, setRosterSort] = useState('trophies')
  const [battles, setBattles] = useState([])
  const [loadingBattles, setLoadingBattles] = useState(false)
  const [battleError, setBattleError] = useState('')

  useEffect(() => {
    setFavImgErr(false)
    setTab('brawlers')
    setRosterQuery('')
    setBattles([])
    setBattleError('')
  }, [player?.id, player?.favoriteBrawler])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  useEffect(() => {
    if (tab !== 'battles' || !player?.isLive) return undefined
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
  }, [tab, player?.isLive, player?.tag])

  const favorite = brawlers.find((b) => b.id === player.favoriteBrawler)
  const favoriteId = favorite?.id || player.favoriteBrawler || 16000000
  const favoriteName = favorite?.name || player.favoriteBrawlerName || 'Shelly'

  const filteredRoster = useMemo(() => {
    const raw = Array.isArray(player.brawlerRoster) ? player.brawlerRoster : []
    const q = rosterQuery.trim().toLowerCase()
    const list = q ? raw.filter((b) => b.name.toLowerCase().includes(q)) : [...raw]
    if (rosterSort === 'power') return list.sort((a, b) => (b.power || 0) - (a.power || 0) || (b.trophies || 0) - (a.trophies || 0))
    if (rosterSort === 'name') return list.sort((a, b) => a.name.localeCompare(b.name))
    return list.sort((a, b) => (b.trophies || 0) - (a.trophies || 0))
  }, [player.brawlerRoster, rosterQuery, rosterSort])

  const copyTag = async () => {
    try {
      await navigator.clipboard.writeText(player.tag)
      showToast(`TAG ${player.tag} copiada!`)
    } catch {
      showToast('Não foi possível copiar automaticamente.')
    }
  }

  const items = [
    ['Troféus', formatNumber(player.trophies)],
    ['Variação (7d)', formatSigned(player.delta)],
    ['Vitórias', formatNumber(player.wins)],
    ['Taxa de vitória', formatPercent(player.winRate)],
    ['Partidas', formatNumber(player.matches)],
    ['Nível', player.level],
  ]

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal card" role="dialog" aria-modal="true" aria-label={`Perfil de ${player.name}`}>
        <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Fechar">
          <X size={18} />
        </button>

        <div className="modal__head">
          <Avatar name={player.name} iconId={player.iconId} color={player.color} size={72} />
          <div>
            <h2>{player.name}</h2>
            <button type="button" className="tag-btn" onClick={copyTag} title="Copiar TAG">
              {player.tag} <Copy size={13} />
            </button>
            <p className="muted">
              <GameIcon as={Building2} size={16} /> {player.club}
            </p>
          </div>
        </div>

        <div className="modal__brawler-fav">
          <div className="modal__brawler-thumb">
            {!favImgErr ? (
              <img
                src={getBrawlerImageUrl(favoriteId)}
                alt={favoriteName}
                onError={() => setFavImgErr(true)}
              />
            ) : (
              <span>{favoriteName[0]}</span>
            )}
          </div>
          <div>
            <small className="muted">Brawler de destaque</small>
            <strong>{favoriteName}</strong>
          </div>
        </div>

        <dl className="modal__grid">
          {items.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="segmented" style={{ marginBottom: 12 }}>
          <button
            type="button"
            className={tab === 'brawlers' ? 'is-active' : ''}
            onClick={() => setTab('brawlers')}
          >
            <GameIcon as={Swords} size={16} /> Brawlers ({(player.brawlerRoster || []).length})
          </button>
          <button
            type="button"
            className={tab === 'battles' ? 'is-active' : ''}
            onClick={() => setTab('battles')}
          >
            <GameIcon as={History} size={16} /> Partidas
          </button>
        </div>

        {tab === 'brawlers' ? (
          <div className="modal__roster">
            <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <input
                type="search"
                className="input"
                style={{ flex: 1, height: 34 }}
                placeholder="Filtrar Brawler…"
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

            {filteredRoster.length === 0 ? (
              <p className="muted">Nenhum Brawler encontrado neste perfil.</p>
            ) : (
              <div className="modal__roster-grid" style={{ maxHeight: 230, overflowY: 'auto' }}>
                {filteredRoster.map((b) => (
                  <div key={b.id} className="modal__roster-item">
                    <img src={getBrawlerImageUrl(b.id)} alt={b.name} loading="lazy" />
                    <div>
                      <strong>{b.name}</strong>
                      <small>{formatNumber(b.trophies)} troféus · Nv.{b.power}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="modal__roster" style={{ marginBottom: 14 }}>
            {!player.isLive ? (
              <p className="muted">Busque uma TAG real na API para ver o histórico recente de partidas.</p>
            ) : loadingBattles ? (
              <p className="muted">Carregando partidas recentes…</p>
            ) : battleError ? (
              <p className="muted">{battleError}</p>
            ) : battles.length === 0 ? (
              <p className="muted">Nenhuma partida recente encontrada.</p>
            ) : (
              <div style={{ display: 'grid', gap: 6, maxHeight: 230, overflowY: 'auto' }}>
                {battles.map((bt) => (
                  <div key={bt.id} className="modal__roster-item" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {bt.brawlerId && <img src={getBrawlerImageUrl(bt.brawlerId)} alt={bt.brawlerName} loading="lazy" />}
                      <div>
                        <strong>
                          {bt.brawlerName} · <FotoModo modo={bt.rawMode || bt.mode} tamanho={16} />
                        </strong>
                        <small>{bt.map} — {bt.result}</small>
                      </div>
                    </div>
                    <small style={{ fontWeight: 600 }}>
                      {bt.trophyChange > 0 ? `+${bt.trophyChange}` : bt.trophyChange}
                    </small>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <p className="demo-note">
          {player.isLive
            ? 'Dados em tempo real carregados via API oficial do Brawl Stars.'
            : 'Perfil de demonstração — busque uma TAG real na barra superior para dados da API.'}
        </p>

        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}
