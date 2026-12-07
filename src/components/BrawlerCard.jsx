import { useState } from 'react'
import { rarities } from '../data/mockData'
import { getBrawlerImageUrl } from '../services/brawlApi'

export default function BrawlerCard({ brawler }) {
  const [imgError, setImgError] = useState(false)
  const rarityColor = rarities[brawler.rarity]?.color || '#94A3B8'

  return (
    <article className="card brawler-card" style={{ '--b-color': brawler.color || rarityColor }}>
      <div className="brawler-card__head">
        <div className="brawler-card__thumb">
          {!imgError ? (
            <img
              src={getBrawlerImageUrl(brawler.id)}
              alt={brawler.name}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="brawler-card__initial" aria-hidden="true">
              {brawler.name[0]}
            </span>
          )}
        </div>
        <div>
          <h3>{brawler.name}</h3>
          <span className="rarity" style={{ color: rarityColor }}>
            {brawler.rarity} · {brawler.role}
          </span>
        </div>
      </div>

      <div className="brawler-card__row">
        <span>Popularidade</span>
        <strong>{brawler.popularity}%</strong>
      </div>
      <div
        className="progress progress--thin"
        role="progressbar"
        aria-valuenow={brawler.popularity}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${brawler.popularity}%` }} />
      </div>
    </article>
  )
}
