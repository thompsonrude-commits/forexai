import { NextRequest, NextResponse } from 'next/server'
import { fetchDaily, fetchWeekly, parseSymbol, synthesizeHourly } from '@/lib/alphavantage'
import { addIndicators } from '@/lib/indicators'

export async function GET(req: NextRequest, { params }: { params: { symbol: string } }) {
  try {
    const symbol   = decodeURIComponent(params.symbol)
    const interval = req.nextUrl.searchParams.get('interval') || 'daily'
    const [from, to] = parseSymbol(symbol)

    let candles
    if (interval === 'weekly') {
      candles = await fetchWeekly(from, to)
    } else if (interval === 'hourly') {
      const daily = await fetchDaily(from, to, 'compact')
      candles = synthesizeHourly(daily, 120)
    } else {
      candles = await fetchDaily(from, to, 'compact')
    }

    const withInd = addIndicators(candles).slice(-300)

    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      interval,
      candles: withInd.map(c => ({
        time:        c.time,
        open:        +c.open.toFixed(6),
        high:        +c.high.toFixed(6),
        low:         +c.low.toFixed(6),
        close:       +c.close.toFixed(6),
        ema_9:       c.ema_9        !== undefined ? +c.ema_9.toFixed(6)        : null,
        ema_21:      c.ema_21       !== undefined ? +c.ema_21.toFixed(6)       : null,
        ema_50:      c.ema_50       !== undefined ? +c.ema_50.toFixed(6)       : null,
        bb_upper:    c.bb_upper     !== undefined ? +c.bb_upper.toFixed(6)     : null,
        bb_mid:      c.bb_mid       !== undefined ? +c.bb_mid.toFixed(6)       : null,
        bb_lower:    c.bb_lower     !== undefined ? +c.bb_lower.toFixed(6)     : null,
        rsi:         c.rsi          !== undefined ? +c.rsi.toFixed(2)          : null,
        macd:        c.macd         !== undefined ? +c.macd.toFixed(6)         : null,
        macd_signal: c.macd_signal  !== undefined ? +c.macd_signal.toFixed(6)  : null,
        macd_hist:   c.macd_hist    !== undefined ? +c.macd_hist.toFixed(6)    : null,
      })),
    })
  } catch (e: any) {
    return NextResponse.json({ detail: e.message }, { status: 500 })
  }
}
