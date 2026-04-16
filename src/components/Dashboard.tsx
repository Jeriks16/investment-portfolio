import type { PositionWithMetrics, PortfolioMetrics } from '../types'

interface DashboardProps {
  positions: PositionWithMetrics[]
  onRefreshPrices: () => void
  isRefreshing: boolean
}

export function Dashboard({ positions, onRefreshPrices, isRefreshing }: DashboardProps) {
  const metrics: PortfolioMetrics = {
    totalValue: positions.reduce((sum, p) => sum + p.total_value, 0),
    totalInvested: positions.reduce((sum, p) => sum + p.total_invested, 0),
    totalGainLoss: positions.reduce((sum, p) => sum + p.gain_loss, 0),
    totalGainLossPercent: 0,
    bestPosition: null,
    worstPosition: null,
    positionsCount: positions.length,
    brokersCount: new Set(positions.map(p => p.broker)).size,
  }

  metrics.totalGainLossPercent = metrics.totalInvested > 0
    ? (metrics.totalGainLoss / metrics.totalInvested) * 100
    : 0

  const sortedByGainLoss = [...positions].sort((a, b) => b.gain_loss_percent - a.gain_loss_percent)
  metrics.bestPosition = sortedByGainLoss[0] || null
  metrics.worstPosition = sortedByGainLoss[sortedByGainLoss.length - 1] || null

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value)

  const formatPercent = (value: number) =>
    `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={onRefreshPrices}
          disabled={isRefreshing}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <svg className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {isRefreshing ? 'Actualizando...' : 'Actualizar precios'}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm text-gray-500">Valor Total</p>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalValue)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm text-gray-500">Capital Invertido</p>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalInvested)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm text-gray-500">Ganancia/Pérdida</p>
          <p className={`text-2xl font-bold ${metrics.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(metrics.totalGainLoss)}
          </p>
          <p className={`text-sm ${metrics.totalGainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatPercent(metrics.totalGainLossPercent)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm text-gray-500">Posiciones / Brokers</p>
          <p className="text-2xl font-bold text-gray-900">{metrics.positionsCount} / {metrics.brokersCount}</p>
        </div>
      </div>

      {/* Best & Worst */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {metrics.bestPosition && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Mejor posición</p>
            <p className="text-lg font-semibold text-gray-900">{metrics.bestPosition.name}</p>
            <p className="text-green-600 font-bold">{formatPercent(metrics.bestPosition.gain_loss_percent)}</p>
          </div>
        )}
        {metrics.worstPosition && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Peor posición</p>
            <p className="text-lg font-semibold text-gray-900">{metrics.worstPosition.name}</p>
            <p className="text-red-600 font-bold">{formatPercent(metrics.worstPosition.gain_loss_percent)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
