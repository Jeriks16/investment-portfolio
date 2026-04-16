import { useState, useMemo } from 'react'
import type { PositionWithMetrics, PositionType } from '../types'

interface PositionTableProps {
  positions: PositionWithMetrics[]
  onEdit: (position: PositionWithMetrics) => void
  onDelete: (id: string) => void
}

type SortKey = keyof PositionWithMetrics
type SortOrder = 'asc' | 'desc'

export function PositionTable({ positions, onEdit, onDelete }: PositionTableProps) {
  const [filterType, setFilterType] = useState<PositionType | ''>('')
  const [filterBroker, setFilterBroker] = useState<string>('')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')

  const brokers = useMemo(() => [...new Set(positions.map(p => p.broker))], [positions])

  const filteredAndSorted = useMemo(() => {
    let result = [...positions]

    if (filterType) {
      result = result.filter(p => p.type === filterType)
    }

    if (filterBroker) {
      result = result.filter(p => p.broker === filterBroker)
    }

    result.sort((a, b) => {
      const aVal = a[sortKey] ?? 0
      const bVal = b[sortKey] ?? 0

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1
      return 0
    })

    return result
  }, [positions, filterType, filterBroker, sortKey, sortOrder])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortOrder('asc')
    }
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value)

  const formatPercent = (value: number) =>
    `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <span className="ml-1 text-gray-300">↕</span>
    return <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Posiciones</h2>

      {/* Filters */}
      <div className="flex gap-4">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as PositionType | '')}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los tipos</option>
          <option value="Fondo">Fondo</option>
          <option value="ETF">ETF</option>
          <option value="Acción">Acción</option>
        </select>

        <select
          value={filterBroker}
          onChange={(e) => setFilterBroker(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los brokers</option>
          {brokers.map(broker => (
            <option key={broker} value={broker}>{broker}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-xl shadow-sm border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100" onClick={() => handleSort('name')}>
                Nombre <SortIcon column="name" />
              </th>
              <th className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100" onClick={() => handleSort('type')}>
                Tipo <SortIcon column="type" />
              </th>
              <th className="px-4 py-3 text-left cursor-pointer hover:bg-gray-100" onClick={() => handleSort('broker')}>
                Broker <SortIcon column="broker" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:bg-gray-100" onClick={() => handleSort('buy_price')}>
                Precio Compra <SortIcon column="buy_price" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:bg-gray-100" onClick={() => handleSort('current_price')}>
                Precio Actual <SortIcon column="current_price" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:bg-gray-100" onClick={() => handleSort('total_value')}>
                Valor Total <SortIcon column="total_value" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:bg-gray-100" onClick={() => handleSort('gain_loss')}>
                P&L (€) <SortIcon column="gain_loss" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:bg-gray-100" onClick={() => handleSort('gain_loss_percent')}>
                P&L (%) <SortIcon column="gain_loss_percent" />
              </th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.map((position) => (
              <tr key={position.id} className="border-t border-gray-200 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{position.name}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    position.type === 'Fondo' ? 'bg-blue-100 text-blue-800' :
                    position.type === 'ETF' ? 'bg-green-100 text-green-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {position.type}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{position.broker}</td>
                <td className="px-4 py-3 text-right text-gray-900">{formatCurrency(position.buy_price)}</td>
                <td className="px-4 py-3 text-right text-gray-900">
                  {position.current_price ? formatCurrency(position.current_price) : '-'}
                </td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">
                  {formatCurrency(position.total_value)}
                </td>
                <td className={`px-4 py-3 text-right font-medium ${position.gain_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(position.gain_loss)}
                </td>
                <td className={`px-4 py-3 text-right font-medium ${position.gain_loss_percent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercent(position.gain_loss_percent)}
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => onEdit(position)}
                      className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => onDelete(position.id)}
                      className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredAndSorted.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No hay posiciones que mostrar
        </div>
      )}
    </div>
  )
}
