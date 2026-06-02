import { NextRequest, NextResponse } from 'next/server'
import { fetchDaily, parseSymbol } from '@/lib/alphavantage'
import { addIndicators, generateSignal } from '@/lib/indicators'

export async function GET(req: NextRequest, { params }: { params: { symbol: string } }) {
  try {
    const symbol = decodeURIComponent(params.symbol)
    const [from, to] = parseSymbol(symbol)
    const candles = await fetchDaily(from, to, 'compact')
    const withInd = addIndicators(candles)
    const signal  = generateSignal(withInd)

    const last20highs  = candles.slice(-20).map(c => c.high)
    const last20lows   = candles.slice(-20).map(c => c.low)
    const resistance   = +Math.max(...last20highs).toFixed(6)
    const support      = +Math.min(...last20lows).toFixed(6)
    const lastPrice    = +candles[candles.length - 1].close.toFixed(6)

    const s = signal.signal
    let summary = ''
    if (s === 'BUY')  summary = 'Indicators are bullish. Consider a long position with stop-loss near support.'
    else if (s === 'SELL') summary = 'Indicators are bearish. Consider a short position with stop-loss near resistance.'
    else summary = 'Mixed signals. Market consolidating. Wait for a clear breakout before entering.'

    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      last_price:          lastPrice,
      support,
      resistance,
      short_term_signal:   signal,
      long_term_signal:    signal,
      summary,
    })
  } catch (e: any) {
    return NextResponse.json({ detail: e.message }, { status: 500 })
  }
}
