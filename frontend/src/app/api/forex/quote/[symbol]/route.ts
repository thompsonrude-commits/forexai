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

    const last = withInd[withInd.length - 1]
    const prev = withInd[withInd.length - 2]
    const change = last.close - prev.close
    const changePct = (change / prev.close) * 100

    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      price:      +last.close.toFixed(6),
      open:       +last.open.toFixed(6),
      high:       +last.high.toFixed(6),
      low:        +last.low.toFixed(6),
      change:     +change.toFixed(6),
      change_pct: +changePct.toFixed(4),
      timestamp:  new Date(last.time * 1000).toISOString(),
      signal,
    })
  } catch (e: any) {
    return NextResponse.json({ detail: e.message }, { status: 500 })
  }
}
