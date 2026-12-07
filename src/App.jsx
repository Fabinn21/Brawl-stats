import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Info } from 'lucide-react'
import { AppProvider, useApp } from './context/AppContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Players from './pages/Players'
import PlayerProfile from './pages/PlayerProfile'
import Rankings from './pages/Rankings'
import Brawlers from './pages/Brawlers'
import Maps from './pages/Maps'
import Settings from './pages/Settings'

function Layout() {
  const { toast } = useApp()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app">
      <div className="main">
        <Navbar />
        <main className="content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/jogadores" element={<Players />} />
            <Route path="/perfil/:tag" element={<PlayerProfile />} />
            <Route path="/rankings" element={<Rankings />} />
            <Route path="/brawlers" element={<Brawlers />} />
            <Route path="/mapas" element={<Maps />} />
            <Route path="/configuracoes" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="footer">
          brawlStats · estatísticas e perfis de jogadores. Não afiliado à Supercell.
        </footer>
      </div>

      <div className="toast-region" aria-live="polite">
        {toast && (
          <div key={toast.id} className="toast">
            <Info size={16} /> {toast.message}
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  )
}
