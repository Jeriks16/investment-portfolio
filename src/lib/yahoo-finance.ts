import yahooFinance from 'yahoo-finance2'

export interface PriceData {
  regularMarketPrice: number
  regularMarketChange: number
  regularMarketChangePercent: number
  regularMarketTime: Date
  currency: string
  symbol: string
}

export async function fetchPrice(ticker: string): Promise<PriceData | null> {
  try {
    const quote = await yahooFinance.quote(ticker) as unknown as {
      regularMarketPrice?: number
      regularMarketChange?: number
      regularMarketChangePercent?: number
      regularMarketTime?: Date
      currency?: string
      symbol?: string
    }

    if (!quote.regularMarketPrice) {
      return null
    }

    return {
      regularMarketPrice: quote.regularMarketPrice,
      regularMarketChange: quote.regularMarketChange ?? 0,
      regularMarketChangePercent: quote.regularMarketChangePercent ?? 0,
      regularMarketTime: quote.regularMarketTime ?? new Date(),
      currency: quote.currency ?? 'EUR',
      symbol: quote.symbol ?? ticker,
    }
  } catch (error) {
    console.error(`Error fetching price for ${ticker}:`, error)
    return null
  }
}

export async function fetchHistoricalData(
  ticker: string,
  period1: Date,
  period2: Date
) {
  try {
    const historical = await yahooFinance.historical(ticker, {
      period1: period1,
      period2: period2,
    }) as unknown as Array<{ date: Date; close: number }>

    return historical.map((h) => ({
      date: h.date,
      close: h.close,
    }))
  } catch (error) {
    console.error(`Error fetching historical data for ${ticker}:`, error)
    return []
  }
}
