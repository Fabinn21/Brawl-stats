import piqueGemaImg from '../assets/modos/pique-gema.png'
import futeBrawlImg from '../assets/modos/fute-brawl.png'
import combateImg from '../assets/modos/combate.png'
import rouboImg from '../assets/modos/roubo.png'
import cacaEstrelasImg from '../assets/modos/caca-estrelas.png'
import zonaEstrategicaImg from '../assets/modos/zona-estrategica.png'
import zonaEstrategicaAlvoImg from '../assets/modos/zona-estrategica-alvo.png'
import hoqueiBrawlImg from '../assets/modos/hoquei-brawl.png'
import basqueteBrawlImg from '../assets/modos/basquete-brawl.png'
import duelosImg from '../assets/modos/duelos.png'
import arenaBrawlImg from '../assets/modos/arena-brawl.png'

const MODOS_PT_BR = {
  gems: { nome: 'Pique-Gema', imagem: piqueGemaImg },
  gemgrab: { nome: 'Pique-Gema', imagem: piqueGemaImg },
  'gem-grab': { nome: 'Pique-Gema', imagem: piqueGemaImg },
  'pique-gema': { nome: 'Pique-Gema', imagem: piqueGemaImg },
  'pique gema': { nome: 'Pique-Gema', imagem: piqueGemaImg },

  ball: { nome: 'Fute-Brawl', imagem: futeBrawlImg },
  brawlball: { nome: 'Fute-Brawl', imagem: futeBrawlImg },
  'brawl-ball': { nome: 'Fute-Brawl', imagem: futeBrawlImg },
  'fute-brawl': { nome: 'Fute-Brawl', imagem: futeBrawlImg },
  'fute brawl': { nome: 'Fute-Brawl', imagem: futeBrawlImg },
  'brawl-ball-5v5': { nome: 'Fute-Brawl 5x5', imagem: futeBrawlImg },
  'fute-brawl-5x5': { nome: 'Fute-Brawl 5x5', imagem: futeBrawlImg },

  showdown: { nome: 'Combate', imagem: combateImg },
  soloshowdown: { nome: 'Combate Solo', imagem: combateImg },
  'solo-showdown': { nome: 'Combate Solo', imagem: combateImg },
  duoshowdown: { nome: 'Combate Duplo', imagem: combateImg },
  'duo-showdown': { nome: 'Combate Duplo', imagem: combateImg },
  trioshowdown: { nome: 'Combate Trio', imagem: combateImg },
  'trio-showdown': { nome: 'Combate Trio', imagem: combateImg },
  combate: { nome: 'Combate', imagem: combateImg },

  heist: { nome: 'Roubo', imagem: rouboImg },
  roubo: { nome: 'Roubo', imagem: rouboImg },

  bounty: { nome: 'Caça Estrelas', imagem: cacaEstrelasImg },
  'caca-estrelas': { nome: 'Caça Estrelas', imagem: cacaEstrelasImg },
  'caça estrelas': { nome: 'Caça Estrelas', imagem: cacaEstrelasImg },

  zone: { nome: 'Zona Estratégica', imagem: zonaEstrategicaAlvoImg || zonaEstrategicaImg },
  hotzone: { nome: 'Zona Estratégica', imagem: zonaEstrategicaAlvoImg || zonaEstrategicaImg },
  'hot-zone': { nome: 'Zona Estratégica', imagem: zonaEstrategicaAlvoImg || zonaEstrategicaImg },
  'zona-estrategica': { nome: 'Zona Estratégica', imagem: zonaEstrategicaAlvoImg || zonaEstrategicaImg },
  'zona estratégica': { nome: 'Zona Estratégica', imagem: zonaEstrategicaAlvoImg || zonaEstrategicaImg },

  knockout: { nome: 'Nocaute', imagem: zonaEstrategicaImg },
  nocaute: { nome: 'Nocaute', imagem: zonaEstrategicaImg },

  hockey: { nome: 'Hóquei-Brawl', imagem: hoqueiBrawlImg },
  'brawl-hockey': { nome: 'Hóquei-Brawl', imagem: hoqueiBrawlImg },
  'hóquei-brawl': { nome: 'Hóquei-Brawl', imagem: hoqueiBrawlImg },

  basketbrawl: { nome: 'Basquete-Brawl', imagem: basqueteBrawlImg },
  'basket-brawl': { nome: 'Basquete-Brawl', imagem: basqueteBrawlImg },
  'basquete-brawl': { nome: 'Basquete-Brawl', imagem: basqueteBrawlImg },

  wipeout: { nome: 'Extermínio', imagem: cacaEstrelasImg },
  exterminio: { nome: 'Extermínio', imagem: cacaEstrelasImg },

  duels: { nome: 'Duelos', imagem: duelosImg },
  duelos: { nome: 'Duelos', imagem: duelosImg },

  brawlarena: { nome: 'Arena Brawl', imagem: arenaBrawlImg },
  'brawl-arena': { nome: 'Arena Brawl', imagem: arenaBrawlImg },
  'arena-brawl': { nome: 'Arena Brawl', imagem: arenaBrawlImg },
}

export function getModeAssetImage(modo) {
  const bruto = String(modo || '').trim()
  const chave = bruto
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
  const semHifen = chave.replace(/-/g, '')
  const entrada =
    MODOS_PT_BR[bruto] ||
    MODOS_PT_BR[chave] ||
    MODOS_PT_BR[semHifen] ||
    null
  return entrada?.imagem || null
}

export default function FotoModo({ modo, tamanho = 18 }) {
  const bruto = String(modo || '').trim()
  const chave = bruto
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
  const semHifen = chave.replace(/-/g, '')

  const entrada =
    MODOS_PT_BR[bruto] ||
    MODOS_PT_BR[chave] ||
    MODOS_PT_BR[semHifen] ||
    null

  const nome = entrada?.nome || bruto || 'Modo'
  const imagem = entrada?.imagem || null

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      {imagem && (
        <img
          src={imagem}
          alt={nome}
          width={tamanho}
          height={tamanho}
          style={{
            width: tamanho,
            height: tamanho,
            objectFit: 'contain',
            borderRadius: 3,
            flexShrink: 0,
          }}
        />
      )}
      <span>{nome}</span>
    </span>
  )
}
