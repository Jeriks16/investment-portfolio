import { supabase } from '../lib/supabase'
import type { Position, PositionWithMetrics } from '../types'

export async function fetchPositions(): Promise<PositionWithMetrics[]> {
  const { data, error } = await supabase
    .from('positions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data || []).map((p: Position) => ({
    ...p,
    current_price: p.current_price ?? p.buy_price,
    total_value: (p.current_price ?? p.buy_price) * p.units,
    total_invested: p.buy_price * p.units,
    gain_loss: ((p.current_price ?? p.buy_price) - p.buy_price) * p.units,
    gain_loss_percent: (((p.current_price ?? p.buy_price) - p.buy_price) / p.buy_price) * 100,
  }))
}

export async function createPosition(position: Omit<Position, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('positions')
    .insert([position])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updatePosition(id: string, updates: Partial<Position>) {
  const { data, error } = await supabase
    .from('positions')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deletePosition(id: string) {
  const { error } = await supabase
    .from('positions')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export async function updatePositionPrice(id: string, price: number) {
  // Update current price
  await supabase
    .from('positions')
    .update({ current_price: price, updated_at: new Date().toISOString() })
    .eq('id', id)

  // Add to price history
  await supabase
    .from('price_history')
    .insert([{ position_id: id, price }])
}

export async function createPositionsBatch(positions: Array<Omit<Position, 'id' | 'created_at' | 'updated_at'>>) {
  const { data, error } = await supabase
    .from('positions')
    .insert(positions)
    .select()

  if (error) throw error
  return data
}
