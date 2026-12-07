import { useState } from 'react'
import { Eye, TrendingUp, TrendingDown, Minus, SearchX } from 'lucide-react'
import { formatNumber, formatSigned } from '../utils/format'
import Avatar from './Avatar'
import PlayerModal from './PlayerModal'

function Delta({ value }) {
  if (value === 0)
    return (
      <span className="trend flat">
        <Minus size={14} /> 0
      </span>
    )
  const up = value > 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span className={`trend ${up ? 'up' : 'down'}`}>
      <Icon size={14} /> {formatSigned(value)}
    </span>
  )
}

export default function PlayerRanking({ players, emptyMessage = 'Nenhum jogador encontrado.' }) {
  const [selected, setSelected] = useState(null)

  if (players.length === 0) {
    return (
      <div className="empty-state">
        <SearchX size={32} />
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Jogador</th>
              <th className="hide-sm">TAG</th>
              <th className="num">Troféus</th>
              <th className="num">Variação</th>
              <th aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {players.map((p, i) => (
              <tr key={p.id}>
                <td>
                  <span className={`rank rank--${i + 1}`}>{i + 1}</span>
                </td>
                <td>
                  <div className="player-cell">
                    <Avatar name={p.name} iconId={p.iconId} color={p.color} size={38} />
                    <div>
                      <strong>{p.name}</strong>
                      <small className="show-sm">{p.tag}</small>
                    </div>
                  </div>
                </td>
                <td className="hide-sm mono">{p.tag}</td>
                <td className="num strong">{formatNumber(p.trophies)}</td>
                <td className="num">
                  <Delta value={p.delta} />
                </td>
                <td className="num">
                  <button type="button" className="btn btn--small" onClick={() => setSelected(p)}>
                    <Eye size={14} /> <span className="hide-xs">Ver perfil</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && <PlayerModal player={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
