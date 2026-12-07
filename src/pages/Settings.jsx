import { RotateCcw } from 'lucide-react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'

export default function Settings() {
  const { settings, setSettings, resetDemo } = useApp()

  const toggle = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }))

  return (
    <div className="page">
      <PageHeader title="Configurações" subtitle="Preferências de interface e exibição." />

      <section className="card">
        <div className="card__header">
          <h2>Aparência</h2>
        </div>

        <div className="setting-row">
          <div>
            <strong>Animações suaves</strong>
            <p className="muted">Ativa transições entre páginas e barras de progresso.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.animations}
            className={`switch ${settings.animations ? 'is-on' : ''}`}
            onClick={() => toggle('animations')}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Modo compacto</strong>
            <p className="muted">Reduz espaçamento interno dos cards e grades.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.compact}
            className={`switch ${settings.compact ? 'is-on' : ''}`}
            onClick={() => toggle('compact')}
          >
            <span />
          </button>
        </div>

        <button type="button" className="btn btn--danger btn--small" onClick={resetDemo}>
          <RotateCcw size={14} /> Restaurar dados iniciais
        </button>
      </section>
    </div>
  )
}
