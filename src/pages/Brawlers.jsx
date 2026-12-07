import { useMemo, useState } from 'react'
import { Search, SearchX, RefreshCw } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { rarities } from '../data/mockData'
import PageHeader from '../components/PageHeader'
import BrawlerCard from '../components/BrawlerCard'

const sorters = {
  popularity: (a, b) => b.popularity - a.popularity,
  rarity: (a, b) => (rarities[b.rarity]?.order || 0) - (rarities[a.rarity]?.order || 0),
  name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
}

export default function Brawlers() {
  const { brawlers, syncBrawlersFromApi, loadingApi } = useApp()
  const [text, setText] = useState('')
  const [rarity, setRarity] = useState('all')
  const [sort, setSort] = useState('popularity')

  const list = useMemo(() => {
    const t = text.trim().toLowerCase()
    return brawlers
      .filter((b) => (rarity === 'all' || b.rarity === rarity) && (!t || b.name.toLowerCase().includes(t)))
      .sort(sorters[sort] || sorters.popularity)
  }, [brawlers, text, rarity, sort])

  return (
    <div className="page">
      <PageHeader title="Brawlers" subtitle="Explore Brawlers oficiais por raridade e função.">
        <button
          type="button"
          className="btn btn--small"
          onClick={syncBrawlersFromApi}
          disabled={loadingApi}
        >
          <RefreshCw size={14} /> {loadingApi ? 'Sincronizando…' : 'Sincronizar API'}
        </button>
        <label className="select">
          <span>Ordenar por</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="popularity">Popularidade</option>
            <option value="rarity">Raridade</option>
            <option value="name">Nome</option>
          </select>
        </label>
      </PageHeader>

      <div className="toolbar">
        <div className="field field--icon">
          <Search size={16} />
          <input
            type="search"
            placeholder="Buscar Brawler…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Buscar Brawler"
          />
        </div>
        <div className="chips">
          {['all', ...Object.keys(rarities)].map((r) => (
            <button
              key={r}
              type="button"
              className={`chip ${rarity === r ? 'is-active' : ''}`}
              style={r !== 'all' ? { '--chip-color': rarities[r].color } : undefined}
              onClick={() => setRarity(r)}
            >
              {r === 'all' ? 'Todas' : r}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="empty-state">
          <SearchX size={32} />
          <p>Nenhum Brawler encontrado.</p>
        </div>
      ) : (
        <div className="grid grid--brawlers">
          {list.map((b) => (
            <BrawlerCard key={b.id} brawler={b} />
          ))}
        </div>
      )}
    </div>
  )
}
