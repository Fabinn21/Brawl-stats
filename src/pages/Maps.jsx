import PageHeader from '../components/PageHeader'
import MapsShowcase from '../components/MapsShowcase'

export default function Maps() {
  return (
    <div className="page">
      <PageHeader
        title="Modos e mapas"
        subtitle="Veja taxas de vitória, modos ativos e Brawlers recomendados para cada mapa."
      />
      <MapsShowcase />
    </div>
  )
}
