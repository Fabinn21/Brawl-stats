import { useState, useEffect } from 'react'
import { getProfileIconUrl } from '../services/brawlApi'

export default function Avatar({ name, iconId = 28000000, color = '#9333EA', size = 40 }) {
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [iconId])

  const src = getProfileIconUrl(iconId)

  return (
    <span
      className="avatar avatar--square"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: `${color}22`,
        borderColor: `${color}55`,
        color,
      }}
    >
      {!imgError ? (
        <img
          src={src}
          alt={name ? `Ícone de ${name}` : 'Ícone de perfil'}
          className="avatar__img"
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        <span>{(name || 'BS').slice(0, 2).toUpperCase()}</span>
      )}
    </span>
  )
}
