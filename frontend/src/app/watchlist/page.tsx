'use client'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import SignalBadge from '@/components/SignalBadge'
import { watchlistApi, forexApi } from '@/lib/api'
import { Trash2, Plus } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { PAIRS } from '@/lib/pairs'

export default function WatchlistPage() {
  const [items, setItems] = useState<string[]>([])
  const [quotes, setQuotes] = useState<Record<string, any>>({})
  const [addSymbol, setAddSymbol] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadWatchlist() }, [])

  const loadWatchlist = async () => {
    // Use localStorage to persist watchlist without auth
    const saved = typeof window !== 'undefined' ? localStorage.getItem('watchlist') : null
    const syms: string[] = saved ? JSON.parse(saved) : []
    setItems(syms)
    if (syms.length > 0) {
      const qs = await Promise.allSettled(syms.map((s: string) => forexApi.getQuote(s)))
      const qmap: Record<string, any> = {}
      qs.forEach((r, i) => {
        if (r.status === 'fulfilled') qmap[syms[i]] = r.value.data
      })
      setQuotes(qmap)
    }
    setLoading(false)
  }

  useEffect(() => { loadWatchlist() }, [])

  const handleAdd = async () => {
    if (!addSymbol) return
    if (items.includes(addSymbol)) { toast.error('Already in watchlist'); return }
    const newItems = [...items, addSymbol]
    setItems(newItems)
    localStorage.setItem('watchlist', JSON.stringify(newItems))
    toast.success(`${addSymbol} added`)
    setAddSymbol('')
    // Load quote for the new symbol
    try {
      const res = await forexApi.getQuote(addSymbol)
      setQuotes(prev => ({ ...prev, [addSymbol]: res.data }))
    } catch {}
  }

  const handleRemove = async (sym: string) => {
    const newItems = items.filter(s => s !== sym)
    setItems(newItems)
    localStorage.setItem('watchlist', JSON.stringify(newItems))
    toast.success(`${sym} removed`)
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-20 pb-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">My Watchlist</h1>
          <div className="flex gap-2">
            <select value={addSymbol} onChange={e => setAddSymbol(e.target.value)}
              className="bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-accent-blue">
              <option value="">Select pair…</option>
              {PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <button onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 bg-accent-blue text-white rounded-lg text-sm hover:bg-blue-600 transition">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-bg-card border border-bg-border rounded-xl p-5 animate-pulse h-16" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <p className="text-lg mb-2">No pairs in your watchlist</p>
            <p className="text-sm">Add a currency pair above to start tracking</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(sym => {
              const q = quotes[sym]
              return (
                <div key={sym} className="bg-bg-card border border-bg-border rounded-xl p-4 flex items-center justify-between">
                  <Link href={`/trade/${encodeURIComponent(sym)}`} className="flex items-center gap-4 flex-1">
                    <span className="text-white font-bold font-mono w-24">{sym}</span>
                    {q ? (
                      <>
                        <span className="font-mono text-white">{q.price?.toFixed(5)}</span>
                        <span className={`text-sm font-mono ${q.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {q.change >= 0 ? '+' : ''}{q.change_pct?.toFixed(3)}%
                        </span>
                        <SignalBadge signal={q.signal?.signal} confidence={q.signal?.confidence} />
                      </>
                    ) : (
                      <span className="text-slate-500 text-sm">Loading…</span>
                    )}
                  </Link>
                  <button onClick={() => handleRemove(sym)}
                    className="text-slate-500 hover:text-red-400 transition p-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
