import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'
import PlayerRanking from '../components/PlayerRanking'

export default function Rankings() {
  const { players } = useApp()
  const [region, setRegion] = useState('all')

  const ranked = useMemo(() => {
    const base = region === 'all' ? players : players.filter((p) => p.region === region)
    return [...base].sort((a, b) => b.trophies - a.trophies)
  }, [players, region])

  const leader = ranked[0]

  return (
    <div className="page">
      <PageHeader title="Rankings" subtitle="Classificação geral de jogadores por total de troféus.">
        <label className="select">
          <span>Filtro</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="all">Todos</option>
            <option value="BR">Brasil</option>
            <option value="Global">Global</option>
            <option value="API">API Oficial</option>
          </select>
        </label>
      </PageHeader>

      {leader && (
        <div className="card leader-banner">
          Líder atual: <strong>{leader.name}</strong> ({leader.tag}) com{' '}
          <strong>{leader.trophies.toLocaleString('pt-BR')}</strong> troféus.
        </div>
      )}

      <div className="card">
        <PlayerRanking players={ranked} />
      </div>
    </div>
  )
}
