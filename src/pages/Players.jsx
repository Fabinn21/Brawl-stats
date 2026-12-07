import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, TrendingUp, TrendingDown, SearchX, Search } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatNumber, formatSigned, formatPercent } from '../utils/format'
import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import PlayerModal from '../components/PlayerModal'

const sorters = {
  trophies: (a, b) => b.trophies - a.trophies,
  delta: (a, b) => b.delta - a.delta,
  winRate: (a, b) => b.winRate - a.winRate,
}

export default function Players() {
  const { players, filteredPlayers, query, setQuery, searchPlayerByTag, loadingApi } = useApp()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('trophies')
  const [region, setRegion] = useState('all')
  const [tagInput, setTagInput] = useState('')

  const selected = players.find((p) => p.id === params.get('perfil')) || null

  const list = useMemo(() => {
    const base = region === 'all' ? filteredPlayers : filteredPlayers.filter((p) => p.region === region)
    return [...base].sort(sorters[sort])
  }, [filteredPlayers, region, sort])

  const open = (p) => navigate(`/perfil/${p.tag.replace('#', '')}`)
  const close = () => setParams({})

  const handleTagSubmit = async (e) => {
    e.preventDefault()
    if (!tagInput.trim()) return
    const player = await searchPlayerByTag(tagInput)
    if (player) {
      setTagInput('')
      navigate(`/perfil/${player.tag.replace('#', '')}`)
    }
  }

  return (
    <div className="page">
      <PageHeader title="Jogadores" subtitle="Busque uma #TAG real pela API ou explore perfis carregados.">
        <label className="select">
          <span>Região</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="all">Todas</option>
            <option value="BR">Brasil</option>
            <option value="Global">Global</option>
            <option value="API">API Oficial</option>
          </select>
        </label>
        <label className="select">
          <span>Ordenar por</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="trophies">Troféus</option>
            <option value="delta">Variação</option>
            <option value="winRate">Taxa de vitória</option>
            <option value="name">Nome</option>
          </select>
        </label>
      </PageHeader>

      <form className="card tag-search-bar" onSubmit={handleTagSubmit}>
        <div className="field field--icon" style={{ flex: 1 }}>
          <Search size={16} />
          <input
            type="text"
            placeholder="Digite uma TAG do Brawl Stars (ex: #2PP ou 8Q2P0YL)…"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            aria-label="Buscar jogador por TAG"
          />
        </div>
        <button type="submit" className="btn btn--primary" disabled={loadingApi}>
          {loadingApi ? 'Consultando API…' : 'Buscar TAG na API'}
        </button>
      </form>

      {query && (
        <p className="muted">
          {list.length} resultado(s) para “{query}”.{' '}
          <button type="button" className="link-btn" onClick={() => setQuery('')}>
            Limpar busca
          </button>
        </p>
      )}

      {list.length === 0 ? (
        <div className="empty-state">
          <SearchX size={32} />
          <p>Nenhum jogador encontrado com esses filtros.</p>
        </div>
      ) : (
        <div className="grid grid--players">
          {list.map((p) => {
            const up = p.delta >= 0
            const Trend = up ? TrendingUp : TrendingDown
            return (
              <article key={p.id} className="card player-card">
                <div className="player-card__head">
                  <Avatar name={p.name} iconId={p.iconId} color={p.color} size={52} />
                  <div>
                    <h3>{p.name}</h3>
                    <span className="mono muted">{p.tag}</span>
                  </div>
                  <span className={`trend ${p.delta === 0 ? 'flat' : up ? 'up' : 'down'}`}>
                    <Trend size={14} /> {formatSigned(p.delta)}
                  </span>
                </div>
                <div className="player-card__stats">
                  <div>
                    <small>Troféus</small>
                    <strong>{formatNumber(p.trophies)}</strong>
                  </div>
                  <div>
                    <small>Vitórias</small>
                    <strong>{formatPercent(p.winRate)}</strong>
                  </div>
                  <div>
                    <small>Clube</small>
                    <strong>{p.club}</strong>
                  </div>
                </div>
                <button type="button" className="btn btn--ghost btn--block" onClick={() => open(p)}>
                  <Eye size={16} /> Ver perfil e brawlers
                </button>
              </article>
            )
          })}
        </div>
      )}

      {selected && <PlayerModal player={selected} onClose={close} />}
    </div>
  )
}
