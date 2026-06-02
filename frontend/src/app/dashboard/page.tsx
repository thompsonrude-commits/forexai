'use client'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import SignalBadge from '@/components/SignalBadge'
import { forexApi } from '@/lib/api'
import { RefreshCw, TrendingUp, TrendingDown, Star } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

const DEFAULT_PAIRS = ['EUR/USD','GBP/USD','USD/JPY','AUD/USD','USD/CHF','GBP/JPY']

interface QuoteData {
  symbol: string
  price: number
  change: number
  change_pct: number
  signal: { signal: string; confidence: number }
}

export default function DashboardPage() {
  const [quotes, setQuotes] = useState<QuoteData[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchQuotes = async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true)
    try {
      const results = await Promise.allSettled(
        DEFAULT_PAIRS.map(p => forexApi.getQuote(p))
      )
      const data = results
        .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
        .map(r => r.value.data)
      setQuotes(data)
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

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-20 pb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Market Overview</h1>
            <p className="text-slate-400 text-sm mt-1">Live signals for major forex pairs</p>
          </div>
          <button
            onClick={() => fetchQuotes(true)}
            className="flex items-center gap-2 px-4 py-2 bg-bg-card border border-bg-border rounded-lg text-slate-400 hover:text-white hover:border-accent-blue transition text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="bg-bg-card border border-bg-border rounded-xl p-5 animate-pulse">
                <div className="h-4 bg-bg-border rounded w-24 mb-3" />
                <div className="h-8 bg-bg-border rounded w-32 mb-2" />
                <div className="h-3 bg-bg-border rounded w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quotes.map((q) => (
              <Link key={q.symbol} href={`/trade/${encodeURIComponent(q.symbol)}`}>
                <div className="bg-bg-card border border-bg-border rounded-xl p-5 hover:border-accent-blue/40 transition cursor-pointer group">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-white font-bold text-lg group-hover:text-accent-blue transition">{q.symbol}</h3>
                      <p className="font-mono text-2xl text-white font-semibold">{q.price?.toFixed(5)}</p>
                    </div>
                    <SignalBadge signal={q.signal?.signal || 'HOLD'} confidence={q.signal?.confidence} />
                  </div>
                  <div className="flex items-center gap-2">
                    {q.change >= 0
                      ? <TrendingUp className="w-4 h-4 text-green-400" />
                      : <TrendingDown className="w-4 h-4 text-red-400" />}
                    <span className={`text-sm font-mono ${q.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {q.change >= 0 ? '+' : ''}{q.change?.toFixed(5)} ({q.change_pct >= 0 ? '+' : ''}{q.change_pct?.toFixed(3)}%)
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/watchlist" className="bg-bg-card border border-bg-border rounded-xl p-5 hover:border-accent-blue/40 transition flex items-center gap-3">
            <Star className="w-5 h-5 text-yellow-400" />
            <div>
              <p className="text-white font-medium">My Watchlist</p>
              <p className="text-slate-400 text-sm">Track your favourite pairs</p>
            </div>
          </Link>
          <Link href="/alerts" className="bg-bg-card border border-bg-border rounded-xl p-5 hover:border-accent-blue/40 transition flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-accent-blue" />
            <div>
              <p className="text-white font-medium">Price Alerts</p>
              <p className="text-slate-400 text-sm">Get notified on signals</p>
            </div>
          </Link>
          <div className="bg-bg-card border border-bg-border rounded-xl p-5 flex items-center gap-3">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <div>
              <p className="text-white font-medium">Data Source</p>
              <p className="text-slate-400 text-sm">Alpha Vantage • Live</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
