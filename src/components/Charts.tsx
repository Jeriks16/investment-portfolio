import type { PositionWithMetrics } from '../types'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'

interface ChartsProps {
  positions: PositionWithMetrics[]
}

const COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
]

const COLORS_GAIN_LOSS = {
  positive: '#10B981',
  negative: '#EF4444',
}

export function Charts({ positions }: ChartsProps) {
  // Data for asset distribution
  const assetData = positions.map(p => ({
    name: p.name,
    value: p.total_value,
    percentage: ((p.total_value / positions.reduce((sum, pos) => sum + pos.total_value, 0)) * 100).toFixed(1),
  }))

  // Data for broker distribution
  const brokerData = Object.entries(
    positions.reduce((acc, p) => {
      acc[p.broker] = (acc[p.broker] || 0) + p.total_value
      return acc
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }))

  // Data for gain/loss by position
  const gainLossData = positions.map(p => ({
    name: p.name.length > 10 ? p.name.substring(0, 10) + '...' : p.name,
    gainLossPercent: p.gain_loss_percent,
    fullName: p.name,
  }))

  // Simulated evolution data (capital vs MSCI World benchmark ~10.5% annual)
  const totalInvested = positions.reduce((sum, p) => sum + p.total_invested, 0)
  const currentValue = positions.reduce((sum, p) => sum + p.total_value, 0)
  const evolutionData = generateEvolutionData(totalInvested, currentValue)

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Gráficos</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribución por Activo</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={assetData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name }) => `${name}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {assetData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Broker Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribución por Broker</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={brokerData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {brokerData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Gain/Loss by Position */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Rentabilidad por Posición</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={gainLossData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={['auto', 'auto']} unit="%" />
              <YAxis dataKey="name" type="category" width={100} />
              <Tooltip />
              <Legend />
              <Bar dataKey="gainLossPercent" name="Rentabilidad %">
                {gainLossData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.gainLossPercent >= 0 ? COLORS_GAIN_LOSS.positive : COLORS_GAIN_LOSS.negative}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Evolution vs MSCI World */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Evolución vs MSCI World (Benchmark 10.5% anual)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={evolutionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="capital" name="Mi Cartera" stroke="#3B82F6" strokeWidth={2} />
              <Line type="monotone" dataKey="msciWorld" name="MSCI World" stroke="#F59E0B" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function generateEvolutionData(initialInvested: number, currentValue: number) {
  const months = 12
  const data = []
  const monthlyGrowthRate = Math.pow(currentValue / initialInvested, 1 / months) - 1
  const msciWorldMonthlyRate = Math.pow(1.105, 1 / 12) - 1 // 10.5% annual

  for (let i = 0; i <= months; i++) {
    const month = i === 0 ? 'Inicio' : `Mes ${i}`
    data.push({
      month,
      capital: initialInvested * Math.pow(1 + monthlyGrowthRate, i),
      msciWorld: initialInvested * Math.pow(1 + msciWorldMonthlyRate, i),
    })
  }

  return data
}
