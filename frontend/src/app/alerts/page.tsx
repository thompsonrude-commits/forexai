'use client'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { alertsApi } from '@/lib/api'
import { PAIRS } from '@/lib/pairs'
import { Trash2, Plus, Bell } from 'lucide-react'
import toast from 'react-hot-toast'

const ALERT_TYPES = [
  { value: 'price_above', label: 'Price Above' },
  { value: 'price_below', label: 'Price Below' },
  { value: 'signal_buy',  label: 'Signal: BUY' },
  { value: 'signal_sell', label: 'Signal: SELL' },
]

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [symbol, setSymbol] = useState('EUR/USD')
  const [alertType, setAlertType] = useState('price_above')
  const [threshold, setThreshold] = useState('')

  useEffect(() => { loadAlerts() }, [])

  const loadAlerts = async () => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('alerts') : null
    setAlerts(saved ? JSON.parse(saved) : [])
    setLoading(false)
  }

  useEffect(() => { loadAlerts() }, [])

  const handleCreate = async () => {
    const needsThreshold = alertType === 'price_above' || alertType === 'price_below'
    if (needsThreshold && !threshold) { toast.error('Enter a price threshold'); return }
    const newAlert = {
      id: Date.now(),
      symbol,
      alert_type: alertType,
      threshold: threshold ? parseFloat(threshold) : undefined,
      is_active: true,
    }
    const newAlerts = [...alerts, newAlert]
    setAlerts(newAlerts)
    localStorage.setItem('alerts', JSON.stringify(newAlerts))
    toast.success('Alert created')
    setThreshold('')
  }

  const handleDelete = async (id: number) => {
    const newAlerts = alerts.filter(a => a.id !== id)
    setAlerts(newAlerts)
    localStorage.setItem('alerts', JSON.stringify(newAlerts))
    toast.success('Alert deleted')
  }

  const needsThreshold = alertType === 'price_above' || alertType === 'price_below'

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-20 pb-10">
        <h1 className="text-2xl font-bold text-white mb-6">Price Alerts</h1>

        {/* Create alert */}
        <div className="bg-bg-card border border-bg-border rounded-xl p-5 mb-6">
          <h2 className="text-white font-medium mb-4">Create Alert</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select value={symbol} onChange={e => setSymbol(e.target.value)}
              className="bg-bg-secondary border border-bg-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-accent-blue">
              {PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select value={alertType} onChange={e => setAlertType(e.target.value)}
              className="bg-bg-secondary border border-bg-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-accent-blue">
              {ALERT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            {needsThreshold && (
              <input type="number" step="0.00001" value={threshold} onChange={e => setThreshold(e.target.value)}
                placeholder="Price (e.g. 1.08500)"
                className="bg-bg-secondary border border-bg-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-accent-blue" />
            )}
            <button onClick={handleCreate}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-accent-blue text-white rounded-lg text-sm hover:bg-blue-600 transition col-span-1">
              <Plus className="w-4 h-4" /> Create
            </button>
          </div>
        </div>

        {/* Alerts list */}
        {loading ? (
          <div className="space-y-3">
            {Array(2).fill(0).map((_, i) => (
              <div key={i} className="bg-bg-card border border-bg-border rounded-xl p-4 animate-pulse h-14" />
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No alerts set up yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map(a => (
              <div key={a.id} className="bg-bg-card border border-bg-border rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Bell className="w-4 h-4 text-accent-blue" />
                  <div>
                    <span className="text-white font-mono font-medium">{a.symbol}</span>
                    <span className="text-slate-400 text-sm ml-3">
                      {ALERT_TYPES.find(t => t.value === a.alert_type)?.label}
                      {a.threshold != null && <span className="ml-2 font-mono text-accent-blue">{a.threshold.toFixed(5)}</span>}
                    </span>
                  </div>
                </div>
                <button onClick={() => handleDelete(a.id)} className="text-slate-500 hover:text-red-400 transition p-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
