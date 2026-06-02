import { NextRequest, NextResponse } from 'next/server'
import { fetchDaily, parseSymbol } from '@/lib/alphavantage'
import { addIndicators, generateSignal, buildForecast } from '@/lib/indicators'

export async function GET(req: NextRequest, { params }: { params: { symbol: string } }) {
  try {
    const symbol = decodeURIComponent(params.symbol)
    const [from, to] = parseSymbol(symbol)
    const candles = await fetchDaily(from, to, 'full')
    const withInd = addIndicators(candles)
    const signal  = generateSignal(withInd)
    const forecast = buildForecast(candles)

    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      last_price: forecast.last_price,
      forecasts:  forecast.forecasts,
      signal_short_term: signal,
      signal_long_term:  signal,
    })
  } catch (e: any) {
    return NextResponse.json({ detail: e.message }, { status: 500 })
  }
}
