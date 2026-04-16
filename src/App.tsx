import { useState, useEffect, useCallback } from 'react'
import { Dashboard } from './components/Dashboard'
import { Charts } from './components/Charts'
import { PositionTable } from './components/PositionTable'
import { PositionForm } from './components/PositionForm'
import { CSVImport } from './components/CSVImport'
import type { PositionWithMetrics, Position } from './types'
import { fetchPositions, createPosition, updatePosition, deletePosition, updatePositionPrice, createPositionsBatch } from './services/positions'
import { fetchPrice } from './lib/yahoo-finance'

type View = 'dashboard' | 'positions' | 'charts' | 'add' | 'edit' | 'import'

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [positions, setPositions] = useState<PositionWithMetrics[]>([])
  const [selectedPosition, setSelectedPosition] = useState<PositionWithMetrics | null>(null)
  const [isRefreshingPrices, setIsRefreshingPrices] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadPositions = useCallback(async () => {
    try {
      const data = await fetchPositions()
      setPositions(data)
      setError(null)
    } catch (err) {
      setError('Error al cargar las posiciones. Asegúrate de configurar Supabase.')
      console.error(err)
    }
  }, [])

  useEffect(() => {
    loadPositions()
  }, [loadPositions])

  const handleRefreshPrices = async () => {
    setIsRefreshingPrices(true)
    try {
      for (const position of positions) {
        if (position.ticker) {
          const priceData = await fetchPrice(position.ticker)
          if (priceData) {
            await updatePositionPrice(position.id, priceData.regularMarketPrice)
          }
        }
      }
      await loadPositions()
      setLastUpdate(new Date())
    } catch (err) {
      setError('Error al actualizar precios')
      console.error(err)
    } finally {
      setIsRefreshingPrices(false)
    }
  }

  const handleAddPosition = async (data: Omit<Position, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    try {
      await createPosition(data)
      await loadPositions()
      setCurrentView('dashboard')
    } catch (err) {
      setError('Error al añadir la posición')
      console.error(err)
    }
  }

  const handleUpdatePosition = async (data: Omit<Position, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    if (!selectedPosition) return
    try {
      await updatePosition(selectedPosition.id, data)
      await loadPositions()
      setCurrentView('positions')
      setSelectedPosition(null)
    } catch (err) {
      setError('Error al actualizar la posición')
      console.error(err)
    }
  }

  const handleDeletePosition = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta posición?')) return
    try {
      await deletePosition(id)
      await loadPositions()
    } catch (err) {
      setError('Error al eliminar la posición')
      console.error(err)
    }
  }

  const handleImportCSV = async (importedPositions: Array<{
    name: string
    type: Position['type']
    broker: string
    buy_price: number
    units: number
    purchase_date: string | null
    ticker: string | null
  }>) => {
    try {
      await createPositionsBatch(importedPositions.map(p => ({
        ...p,
        current_price: p.buy_price,
      })))
      await loadPositions()
      setCurrentView('dashboard')
    } catch (err) {
      setError('Error al importar posiciones')
      console.error(err)
    }
  }

  const renderView = () => {
    switch (currentView) {
      case 'add':
        return (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Añadir Nueva Posición</h2>
            <PositionForm onSubmit={handleAddPosition} onCancel={() => setCurrentView('dashboard')} />
          </div>
        )
      case 'edit':
        return (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Editar Posición</h2>
            <PositionForm
              position={selectedPosition}
              onSubmit={handleUpdatePosition}
              onCancel={() => {
                setCurrentView('positions')
                setSelectedPosition(null)
              }}
            />
          </div>
        )
      case 'import':
        return (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Importar desde CSV</h2>
            <CSVImport onImport={handleImportCSV} onCancel={() => setCurrentView('dashboard')} />
          </div>
        )
      case 'charts':
        return <Charts positions={positions} />
      case 'positions':
        return (
          <PositionTable
            positions={positions}
            onEdit={(p) => {
              setSelectedPosition(p)
              setCurrentView('edit')
            }}
            onDelete={handleDeletePosition}
          />
        )
      default:
        return (
          <>
            <Dashboard
              positions={positions}
              onRefreshPrices={handleRefreshPrices}
              isRefreshing={isRefreshingPrices}
            />
            {lastUpdate && (
              <p className="text-sm text-gray-500">
                Última actualización: {lastUpdate.toLocaleTimeString()}
              </p>
            )}
          </>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">📈 Cartera de Inversiones</h1>
            <nav className="flex gap-2">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-4 py-2 rounded-lg ${currentView === 'dashboard' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('positions')}
                className={`px-4 py-2 rounded-lg ${currentView === 'positions' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                Posiciones
              </button>
              <button
                onClick={() => setCurrentView('charts')}
                className={`px-4 py-2 rounded-lg ${currentView === 'charts' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                Gráficos
              </button>
              <button
                onClick={() => setCurrentView('add')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                + Añadir
              </button>
              <button
                onClick={() => setCurrentView('import')}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Importar CSV
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
            {error}
            <button onClick={() => setError(null)} className="ml-4 underline">Cerrar</button>
          </div>
        )}

        {renderView()}
      </main>
    </div>
  )
}

export default App
