import { GameIcon } from '../components/profile/StatIcon'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Trophy, Zap, HelpCircle, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatNumber } from '../utils/format'
import Avatar from '../components/Avatar'

export default function Home() {
  const { players, savedTags, searchPlayerByTag, loadingApi, clearSearchHistory } = useApp()
  const [tagInput, setTagInput] = useState('')
  const [showTagTip, setShowTagTip] = useState(false)
  const navigate = useNavigate()

  // Apenas jogadores que já foram pesquisados pelo usuário
  const searchedPlayers = savedTags
    .map((tag) => players.find((p) => p.tag.toUpperCase() === tag.toUpperCase()))
    .filter(Boolean)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!tagInput.trim()) return
    const found = await searchPlayerByTag(tagInput)
    if (found) {
      setTagInput('')
      navigate(`/perfil/${found.tag.replace('#', '')}`)
    }
  }

  return (
    <div className="ninja-home">
      <div className="ninja-hero">
        <div className="ninja-hero__top">
          <div>
            <h1>
              Quanto tempo você passa no <span>Brawl Stars?</span>
            </h1>
            <p>
              Busque sua #TAG oficial para ver troféus, histórico de partidas e estatísticas completas dos seus Brawlers.
            </p>
          </div>
          <div className="ninja-emblem" aria-hidden="true">
            <GameIcon as={Zap} size={40} strokeWidth={2.5} />
          </div>
        </div>

        <form className="ninja-search-box" onSubmit={handleSearch} role="search">
          <Search size={18} className="ninja-search-box__icon" />
          <input
            type="text"
            placeholder="Digite sua #TAG (ex: #2PP ou 8Q2P0YL)..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            aria-label="Buscar por tag"
          />
          <button type="submit" className="ninja-search-box__btn" disabled={loadingApi}>
            {loadingApi ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {searchedPlayers.length > 0 && (
          <div className="ninja-history" aria-label="Jogadores pesquisados recentemente">
            <div className="ninja-history__header">
              <span>Pesquisados recentemente</span>
              {clearSearchHistory && (
                <button
                  type="button"
                  className="ninja-history__clear"
                  onClick={clearSearchHistory}
                  title="Limpar histórico"
                >
                  <Trash2 size={13} /> Limpar
                </button>
              )}
            </div>

            <div className="ninja-history__list">
              {searchedPlayers.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="ninja-history__item"
                  onClick={() => navigate(`/perfil/${p.tag.replace('#', '')}`)}
                >
                  <Avatar name={p.name} iconId={p.iconId} color={p.color} size={38} />
                  <div className="ninja-history__info">
                    <strong>{p.name}</strong>
                    <small>{p.club || p.tag}</small>
                  </div>
                  <div className="ninja-history__trophies">
                    <GameIcon as={Trophy} size={16} />
                    <span>{formatNumber(p.trophies)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="ninja-tip-wrap">
          <button
            type="button"
            className="ninja-tip-btn"
            onClick={() => setShowTagTip((prev) => !prev)}
          >
            <GameIcon as={HelpCircle} size={18} /> Qual é minha tag?
          </button>

          {showTagTip && (
            <div className="ninja-tip-box">
              Abra o <strong>Brawl Stars</strong>, toque no seu <strong>ícone de perfil</strong> no canto superior esquerdo e copie o código que começa com <strong>#</strong> logo abaixo do seu avatar.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
