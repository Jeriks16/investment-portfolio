import { useState } from 'react'
import type { PositionType } from '../types'

interface CSVImportProps {
  onImport: (positions: Array<{
    name: string
    type: PositionType
    broker: string
    buy_price: number
    units: number
    purchase_date: string | null
    ticker: string | null
  }>) => void
  onCancel: () => void
}

export function CSVImport({ onImport, onCancel }: CSVImportProps) {
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<Array<Record<string, string>>>([])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string
        const lines = text.split('\n').filter(line => line.trim())
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase())

        const requiredHeaders = ['nombre', 'tipo', 'broker', 'precio_compra', 'unidades']
        const missingHeaders = requiredHeaders.filter(h => !headers.includes(h))

        if (missingHeaders.length > 0) {
          setError(`Faltan columnas: ${missingHeaders.join(', ')}`)
          return
        }

        const positions = lines.slice(1).map((line) => {
          const values = line.split(',').map(v => v.trim())
          const row: Record<string, string> = {}
          headers.forEach((header, i) => {
            row[header] = values[i] || ''
          })
          return row
        }).filter(row => row.nombre)

        setPreview(positions)
        setError(null)
      } catch (err) {
        setError('Error al procesar el archivo CSV')
      }
    }

    reader.readAsText(file)
  }

  const handleImport = () => {
    const positions = preview.map(row => ({
      name: row.nombre,
      type: row.tipo as PositionType,
      broker: row.broker,
      buy_price: parseFloat(row.precio_compra || row.precioCompra || '0'),
      units: parseFloat(row.unidades || row.numeroUnidades || '0'),
      purchase_date: row.fecha || null,
      ticker: row.ticker || null,
    }))

    onImport(positions)
  }

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <input
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          className="hidden"
          id="csv-upload"
        />
        <label htmlFor="csv-upload" className="cursor-pointer">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="mt-2 text-sm text-gray-600">
            Haz clic para subir un CSV o arrastra el archivo aquí
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Columnas requeridas: nombre, tipo, broker, precio_compra, unidades
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Opcionales: precio_actual, fecha, ticker
          </p>
        </label>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
          {error}
        </div>
      )}

      {preview.length > 0 && (
        <>
          <div className="text-sm text-gray-600">
            {preview.length} posiciones encontradas
          </div>

          <div className="max-h-64 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-2 text-left">Nombre</th>
                  <th className="px-4 py-2 text-left">Tipo</th>
                  <th className="px-4 py-2 text-left">Broker</th>
                  <th className="px-4 py-2 text-right">Precio Compra</th>
                  <th className="px-4 py-2 text-right">Unidades</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 10).map((row, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-2">{row.nombre}</td>
                    <td className="px-4 py-2">{row.tipo}</td>
                    <td className="px-4 py-2">{row.broker}</td>
                    <td className="px-4 py-2 text-right">{row.precio_compra || row.precioCompra}</td>
                    <td className="px-4 py-2 text-right">{row.unidades || row.numeroUnidades}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.length > 10 && (
              <p className="text-center text-gray-500 py-2">
                ... y {preview.length - 10} más
              </p>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleImport}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Importar {preview.length} posiciones
            </button>
            <button
              onClick={onCancel}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Cancelar
            </button>
          </div>
        </>
      )}
    </div>
  )
}
