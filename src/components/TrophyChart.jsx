import { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { trophyHistory, periodOptions } from '../data/mockData'
import { formatNumber } from '../utils/format'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="chart-tooltip">
      <span>
        {point.weekday}, {point.short}
      </span>
      <strong>{formatNumber(point.trophies)} troféus</strong>
    </div>
  )
}

export default function TrophyChart() {
  const [period, setPeriod] = useState(14)
  const data = trophyHistory[period] || trophyHistory[14]

  return (
    <section className="card chart-card">
      <div className="card__header">
        <div>
          <h2>Evolução de troféus</h2>
          <p className="muted">Histórico recente da temporada</p>
        </div>
        <div className="segmented" role="group" aria-label="Período">
          {periodOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={period === opt.value ? 'is-active' : ''}
              onClick={() => setPeriod(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-card__plot">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="trophyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9333EA" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#9333EA" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#23233a" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="short" stroke="#80809a" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis
              stroke="#80809a"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              domain={['auto', 'auto']}
              tickFormatter={(v) => `${Math.round(v / 1000)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="trophies"
              stroke="#9333EA"
              strokeWidth={2}
              fill="url(#trophyFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
