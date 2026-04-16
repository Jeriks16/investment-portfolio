export type PositionType = 'Fondo' | 'ETF' | 'Acción'

export interface Position {
  id: string
  user_id?: string
  name: string
  type: PositionType
  broker: string
  buy_price: number
  current_price: number | null
  units: number
  purchase_date: string | null
  ticker: string | null
  created_at: string
  updated_at: string
}

export interface PositionWithMetrics extends Position {
  total_value: number
  total_invested: number
  gain_loss: number
  gain_loss_percent: number
}

export interface PriceHistory {
  id: string
  position_id: string
  price: number
  recorded_at: string
}

export interface PortfolioMetrics {
  totalValue: number
  totalInvested: number
  totalGainLoss: number
  totalGainLossPercent: number
  bestPosition: PositionWithMetrics | null
  worstPosition: PositionWithMetrics | null
  positionsCount: number
  brokersCount: number
}
