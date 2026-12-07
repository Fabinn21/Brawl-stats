import { NavLink } from 'react-router-dom'
import navInicioImg from '../assets/nav/nav-inicio.png'
import navJogadoresImg from '../assets/nav/nav-jogadores.png'
import navRankingImg from '../assets/nav/nav-ranking.png'
import navBrawlersImg from '../assets/nav/nav-brawlers.png'
import navMapasImg from '../assets/nav/nav-mapas.png'
import navConfiguracoesImg from '../assets/nav/nav-configuracoes.png'

const links = [
  { to: '/', label: 'Início', img: navInicioImg, end: true },
  { to: '/jogadores', label: 'Jogadores', img: navJogadoresImg },
  { to: '/rankings', label: 'Rankings', img: navRankingImg },
  { to: '/brawlers', label: 'Brawlers', img: navBrawlersImg },
  { to: '/mapas', label: 'Mapas', img: navMapasImg },
  { to: '/configuracoes', label: 'Configurações', img: navConfiguracoesImg },
]

export default function NavMenu() {
  return (
    <nav className="nav-menu" aria-label="Navegação principal">
      {links.map(({ to, label, img, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}
        >
          {img ? (
            <img
              src={img}
              alt={label}
              className="nav-item__img"
              width={18}
              height={18}
            />
          ) : (
            Icon && <Icon size={16} />
          )}
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
