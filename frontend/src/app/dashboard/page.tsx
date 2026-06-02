'use client'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { forexApi } from '@/lib/api'
import { RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

const DEFAULT_PAIRS = ['EUR/USD','GBP/USD','USD/JPY','AUD/USD','USD/CHF','GBP/JPY','USD/CAD','EUR/JPY']

interface QuoteData {
  symbol: string
  price: number
  change: number
  change_pct: number
  signal: { signal: string; confidence: number; reasons: string[] }
}

function SignalPill({ signal, confidence }: { signal: string; confidence: number }) {
  const styles: Record<string, string> = {
    BUY:  'bg-green-500 text-white',
    SELL: 'bg-red-500 text-white',
    HOLD: 'bg-yellow-500 text-black',
  }
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-black tracking-wide ${styles[signal] || styles.HOLD}`}>
      {signal === 'BUY' ? '▲ BUY' : signal === 'SELL' ? '▼ SELL' : '◆ HOLD'} {confidence}%
    </span>
  )
}

export default function DashboardPage() {
  const [quotes, setQuotes] = useState<QuoteData[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<string>('')

  const fetchQuotes = async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true)
    try {
      const results = await Promise.allSettled(DEFAULT_PAIRS.map(p => forexApi.getQuote(p)))
      const data = results
        .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
        .map(r => r.value.data)
      setQuotes(data)
      setLastUpdated(new Date().toLocaleTimeString())
    } catch {
      toast.error('Failed to fetch quotes')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchQuotes()
    const interval = setInterval(() => fetchQuotes(), 60000)
    return () => clearInterval(interval)
  }, [])

  const buys  = quotes.filter(q => q.signal?.signal === 'BUY')
  const sells = quotes.filter(q => q.signal?.signal === 'SELL')

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-20 pb-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Live Trading Signals</h1>
            <p className="text-slate-400 text-sm mt-1">
              {lastUpdated ? `Updated ${lastUpdated}` : 'Loading…'} · Tap any pair for full analysis
            </p>
          </div>
          <button onClick={() => fetchQuotes(true)}
            className="flex items-center gap-2 px-4 py-2 bg-bg-card border border-bg-border rounded-lg text-slate-400 hover:text-white hover:border-accent-blue transition text-sm">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Summary bar */}
        {!loading && quotes.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-center">
              <p className="text-3xl font-black text-green-400">{buys.length}</p>
              <p className="text-green-400 text-sm font-semibold mt-1">▲ BUY signals</p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
              <p className="text-3xl font-black text-red-400">{sells.length}</p>
              <p className="text-red-400 text-sm font-semibold mt-1">▼ SELL signals</p>
            </div>
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-center">
              <p className="text-3xl font-black text-yellow-400">{quotes.length - buys.length - sells.length}</p>
              <p className="text-yellow-400 text-sm font-semibold mt-1">◆ HOLD signals</p>
            </div>
          </div>
        )}

        {/* Pair cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="bg-bg-card border border-bg-border rounded-xl p-5 animate-pulse h-36" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quotes.map((q) => {
              const sig = q.signal?.signal || 'HOLD'
              const conf = q.signal?.confidence || 0
              const isBuy  = sig === 'BUY'
              const isSell = sig === 'SELL'
              const borderColor = isBuy ? 'border-green-500/40 hover:border-green-500/70' : isSell ? 'border-red-500/40 hover:border-red-500/70' : 'border-yellow-500/20 hover:border-yellow-500/40'
              const Icon = isBuy ? TrendingUp : isSell ? TrendingDown : Minus
              const iconColor = isBuy ? 'text-green-400' : isSell ? 'text-red-400' : 'text-yellow-400'

              return (
                <Link key={q.symbol} href={`/trade/${encodeURIComponent(q.symbol)}`}>
                  <div className={`bg-bg-card border ${borderColor} rounded-xl p-5 transition cursor-pointer group`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-white font-bold font-mono text-lg">{q.symbol}</span>
                      <Icon className={`w-5 h-5 ${iconColor}`} />
                    </div>
                    <p className="font-mono text-white text-xl font-semibold mb-2">{q.price?.toFixed(5)}</p>
                    <div className="flex items-center justify-between">
                      <SignalPill signal={sig} confidence={conf} />
                      <span className={`text-xs font-mono ${q.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {q.change >= 0 ? '+' : ''}{q.change_pct?.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        <p className="text-center text-slate-600 text-xs mt-8">
          Click any pair for detailed chart, forecast timeline, and full analysis
        </p>
      </div>
    </div>
  )
}
