import { useMemo, useState } from 'react'
import { HelpCircle, Sparkles } from 'lucide-react'
import { brawlers as catalog } from '../../data/mockData'
import { getBrawlerImageUrl } from '../../services/brawlApi'
import { Section } from './ProfileSections'

/* -------------------------------- Qual Brawler combina com você? -------------------------------- */
const QUESTIONS = [
  {
    q: 'Como você prefere lutar?',
    a: [
      { t: 'Bem de perto, na pressão', w: { Tanque: 2, Assassino: 1 } },
      { t: 'De longe, com mira', w: { Atirador: 2 } },
      { t: 'Ajudando o time', w: { Suporte: 2 } },
      { t: 'Controlando o mapa', w: { Controle: 2 } },
    ],
  },
  {
    q: 'Qual é o seu papel no time?',
    a: [
      { t: 'Ir na frente e aguentar o dano', w: { Tanque: 2 } },
      { t: 'Eliminar o alvo mais importante', w: { Assassino: 2 } },
      { t: 'Curar e dar suporte', w: { Suporte: 2 } },
      { t: 'Segurar a zona', w: { Controle: 2, Atirador: 1 } },
    ],
  },
  {
    q: 'Qual é o seu ritmo de jogo?',
    a: [
      { t: 'Agressivo', w: { Assassino: 2, Tanque: 1 } },
      { t: 'Calculado', w: { Atirador: 2, Controle: 1 } },
      { t: 'Cooperativo', w: { Suporte: 2, Tanque: 1 } },
      { t: 'Imprevisível', w: { Assassino: 1, Controle: 1, Atirador: 1 } },
    ],
  },
]

export function BrawlerQuiz() {
  const [answers, setAnswers] = useState([])
  const done = answers.length === QUESTIONS.length

  const result = useMemo(() => {
    if (!done) return null
    const score = {}
    answers.forEach((a, i) => {
      Object.entries(QUESTIONS[i].a[a].w).forEach(([role, pts]) => {
        score[role] = (score[role] || 0) + pts
      })
    })
    const role = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0]
    const options = catalog.filter((b) => b.role === role)
    const pick = options[answers.reduce((a, b) => a + b, 0) % options.length] || catalog[0]
    return { role, pick }
  }, [answers, done])

  return (
    <Section id="quiz" icon={Sparkles} title="Qual Brawler combina com você?">
      {done && result ? (
        <div className="pf-game">
          <img src={getBrawlerImageUrl(result.pick.id)} alt={result.pick.name} />
          <div className="pf-game__body">
            <p>
              Você é <strong>{result.pick.name}</strong>!
            </p>
            <p className="muted pf-note">Estilo: {result.role}</p>
            <button type="button" className="btn btn--small" onClick={() => setAnswers([])}>
              Refazer
            </button>
          </div>
        </div>
      ) : (
        <div>
          <small className="muted">
            Pergunta {answers.length + 1} de {QUESTIONS.length}
          </small>
          <h3 style={{ margin: '4px 0 10px' }}>{QUESTIONS[answers.length].q}</h3>
          <div className="pf-quiz">
            {QUESTIONS[answers.length].a.map((opt, i) => (
              <button key={opt.t} type="button" className="btn" onClick={() => setAnswers((a) => [...a, i])}>
                {opt.t}
              </button>
            ))}
          </div>
        </div>
      )}
    </Section>
  )
}

/* ------------------------------------ Perguntas frequentes ------------------------------------ */
const FAQ = [
  {
    q: 'De onde vêm os dados do perfil?',
    a: 'Da API oficial da Supercell, pela #TAG que você buscou. Os perfis de demonstração usam dados fictícios.',
  },
  {
    q: 'Por que não aparecem Ranqueado e Fama?',
    a: 'A API oficial não entrega esses campos. Eles só aparecem quando existir uma fonte de dados para eles.',
  },
  {
    q: 'Como funciona o histórico de nomes, clubes e troféus?',
    a: 'A API não guarda o passado. O app grava um registro neste navegador cada vez que você abre o perfil, então o histórico começa na primeira visita.',
  },
  {
    q: 'O que é o acompanhamento automático?',
    a: 'Ao iniciar, o perfil fica salvo e é atualizado sozinho quando você abre o app. Ele só roda com o app aberto.',
  },
  {
    q: 'Por que algumas estatísticas usam só 25 partidas?',
    a: 'A API oficial só devolve as 25 últimas partidas de cada jogador.',
  },
]

export function Faq() {
  return (
    <Section id="faq" icon={HelpCircle} title="Dúvidas frequentes">
      <div className="pf-faq">
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p className="muted">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
