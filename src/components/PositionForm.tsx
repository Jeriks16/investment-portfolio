import { useState, useEffect } from 'react'
import type { Position, PositionType } from '../types'

interface PositionFormProps {
  position?: Position | null
  onSubmit: (data: Omit<Position, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => void
  onCancel: () => void
}

export function PositionForm({ position, onSubmit, onCancel }: PositionFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Fondo' as PositionType,
    broker: '',
    buy_price: '',
    units: '',
    purchase_date: '',
    ticker: '',
  })

  useEffect(() => {
    if (position) {
      setFormData({
        name: position.name,
        type: position.type,
        broker: position.broker,
        buy_price: String(position.buy_price),
        units: String(position.units),
        purchase_date: position.purchase_date || '',
        ticker: position.ticker || '',
      })
    }
  }, [position])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name: formData.name,
      type: formData.type,
      broker: formData.broker,
      buy_price: parseFloat(formData.buy_price),
      units: parseFloat(formData.units),
      purchase_date: formData.purchase_date || null,
      ticker: formData.ticker || null,
      current_price: null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as PositionType })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="Fondo">Fondo</option>
            <option value="ETF">ETF</option>
            <option value="Acción">Acción</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Broker</label>
          <input
            type="text"
            value={formData.broker}
            onChange={(e) => setFormData({ ...formData, broker: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Precio de Compra (€)</label>
          <input
            type="number"
            step="0.0001"
            value={formData.buy_price}
            onChange={(e) => setFormData({ ...formData, buy_price: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Número de Unidades</label>
          <input
            type="number"
            step="0.0001"
            value={formData.units}
            onChange={(e) => setFormData({ ...formData, units: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Compra</label>
          <input
            type="date"
            value={formData.purchase_date}
            onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ticker Yahoo Finance (opcional)</label>
          <input
            type="text"
            value={formData.ticker}
            onChange={(e) => setFormData({ ...formData, ticker: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Ej: AAPL, MSFT, VUAA.L"
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {position ? 'Actualizar' : 'Añadir'} Posición
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
