'use client'
import { useEffect, useRef } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  LineData,
} from 'lightweight-charts'

interface Candle {
  time: number
  open: number
  high: number
  low: number
  close: number
  ema_9?: number | null
  ema_21?: number | null
  ema_50?: number | null
  bb_upper?: number | null
  bb_mid?: number | null
  bb_lower?: number | null
}

interface Props {
  candles: Candle[]
  showEMA?: boolean
  showBB?: boolean
  height?: number
}

export default function TradingChart({ candles, showEMA = true, showBB = true, height = 400 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)

  useEffect(() => {
    if (!containerRef.current || candles.length === 0) return

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#131b2e' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e2d4a' },
        horzLines: { color: '#1e2d4a' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#1e2d4a' },
      timeScale: { borderColor: '#1e2d4a', timeVisible: true },
      width: containerRef.current.clientWidth,
      height,
    })

    chartRef.current = chart

    // Candlestick series
    const candleSeries = chart.addCandlestickSeries({
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderUpColor: '#22c55e',
      borderDownColor: '#ef4444',
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    })

    const candleData: CandlestickData[] = candles.map((c) => ({
      time: c.time as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }))
    candleSeries.setData(candleData)

    // EMA lines
    if (showEMA) {
      const ema9 = chart.addLineSeries({ color: '#3b82f6', lineWidth: 1, title: 'EMA 9' })
      const ema21 = chart.addLineSeries({ color: '#a855f7', lineWidth: 1, title: 'EMA 21' })
      const ema50 = chart.addLineSeries({ color: '#f59e0b', lineWidth: 1, title: 'EMA 50' })

      ema9.setData(candles.filter(c => c.ema_9).map(c => ({ time: c.time as any, value: c.ema_9! })))
      ema21.setData(candles.filter(c => c.ema_21).map(c => ({ time: c.time as any, value: c.ema_21! })))
      ema50.setData(candles.filter(c => c.ema_50).map(c => ({ time: c.time as any, value: c.ema_50! })))
    }

    // Bollinger Bands
    if (showBB) {
      const bbUpper = chart.addLineSeries({ color: '#94a3b8', lineWidth: 1, lineStyle: 2, title: 'BB Upper' })
      const bbMid   = chart.addLineSeries({ color: '#64748b', lineWidth: 1, lineStyle: 2, title: 'BB Mid' })
      const bbLower = chart.addLineSeries({ color: '#94a3b8', lineWidth: 1, lineStyle: 2, title: 'BB Lower' })

      bbUpper.setData(candles.filter(c => c.bb_upper).map(c => ({ time: c.time as any, value: c.bb_upper! })))
      bbMid.setData(candles.filter(c => c.bb_mid).map(c => ({ time: c.time as any, value: c.bb_mid! })))
      bbLower.setData(candles.filter(c => c.bb_lower).map(c => ({ time: c.time as any, value: c.bb_lower! })))
    }

    chart.timeScale().fitContent()

    const handleResize = () => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth })
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [candles, showEMA, showBB, height])

  return <div ref={containerRef} className="chart-container" style={{ height }} />
}
