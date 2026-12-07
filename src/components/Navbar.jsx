import combateLogoImg from '../assets/modos/combate.png'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatNumber } from '../utils/format'
import useClickOutside from '../hooks/useClickOutside'
import Avatar from './Avatar'
import NavMenu from './NavMenu'

export default function Navbar() {
  const {
    query,
    setQuery,
    filteredPlayers,
    searchPlayerByTag,
    loadingApi,
  } = useApp()
  const navigate = useNavigate()

  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef(null)

  useClickOutside(searchRef, () => setSearchOpen(false), searchOpen)

  const suggestions = filteredPlayers.slice(0, 5)
  const trimmedQuery = query.trim()
  const looksLikeTag = /^#?[0-9A-Za-z]{3,}$/.test(trimmedQuery)

  const submitSearch = async (e) => {
    e.preventDefault()
    if (looksLikeTag) {
      const found = await searchPlayerByTag(trimmedQuery)
      setSearchOpen(false)
      if (found) {
        navigate(`/perfil/${found.tag.replace('#', '')}`)
        return
      }
    }
    setSearchOpen(false)
    navigate('/jogadores')
  }

  const openPlayer = (player) => {
    setSearchOpen(false)
    navigate(`/perfil/${player.tag.replace('#', '')}`)
  }

  return (
    <header className="navbar">
      <div className="navbar__row">
        <Link to="/" className="brand" aria-label="brawlStats — início">
          <img
            src={combateLogoImg}
            alt="brawlStats"
            className="brand__logo"
            width={28}
            height={28}
          />
          <span>
            brawl<strong>Stats</strong>
          </span>
        </Link>

        <div className="search" ref={searchRef}>
          <form onSubmit={submitSearch} role="search">
            <Search size={18} className="search__icon" />
            <input
              id="global-search"
              type="search"
              placeholder="Buscar nome ou #TAG da API…"
              value={query}
              autoComplete="off"
              onChange={(e) => {
                setQuery(e.target.value)
                setSearchOpen(true)
              }}
              onFocus={() => setSearchOpen(true)}
              aria-label="Buscar jogador"
            />
            {query && (
              <button
                type="button"
                className="search__clear"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
              >
                <X size={16} />
              </button>
            )}
          </form>

          {searchOpen && trimmedQuery && (
            <div className="dropdown search__results">
              {looksLikeTag && (
                <button
                  type="button"
                  className="dropdown__item"
                  disabled={loadingApi}
                  onClick={submitSearch}
                >
                  <Search size={16} />
                  <span className="dropdown__text">
                    <strong>{loadingApi ? 'Buscando TAG na API…' : `Buscar TAG ${trimmedQuery.toUpperCase()} na API`}</strong>
                    <small>Consulta direta em /players</small>
                  </span>
                </button>
              )}

              {suggestions.length === 0 && !looksLikeTag ? (
                <p className="dropdown__empty">Nenhum jogador encontrado para “{query}”.</p>
              ) : (
                <>
                  {suggestions.map((p) => (
                    <button key={p.id} type="button" className="dropdown__item" onClick={() => openPlayer(p)}>
                      <Avatar name={p.name} iconId={p.iconId} color={p.color} size={32} />
                      <span className="dropdown__text">
                        <strong>{p.name}</strong>
                        <small>{p.tag}</small>
                      </span>
                      <span className="dropdown__meta">{formatNumber(p.trophies)}</span>
                    </button>
                  ))}
                  <button type="button" className="dropdown__footer" onClick={submitSearch}>
                    Ver todos os resultados
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <NavMenu />
    </header>
  )
}
