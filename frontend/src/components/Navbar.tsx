'use client'
import Link from 'next/link'
import { TrendingUp, Bell, Star, BarChart2 } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-bg-border bg-bg-primary/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-white">
          <TrendingUp className="w-5 h-5 text-accent-blue" />
          <span>ForexAI</span>
        </Link>

        <div className="flex items-center gap-1">
          <Link href="/dashboard" className="nav-btn">
            <BarChart2 className="w-4 h-4" /> Dashboard
          </Link>
          <Link href="/watchlist" className="nav-btn">
            <Star className="w-4 h-4" /> Watchlist
          </Link>
          <Link href="/alerts" className="nav-btn">
            <Bell className="w-4 h-4" /> Alerts
          </Link>
        </div>
      </div>

      <style jsx>{`
        .nav-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 0.875rem;
          color: #94a3b8;
          transition: all 0.15s;
          text-decoration: none;
        }
        .nav-btn:hover { background: #131b2e; color: #e2e8f0; }
      `}</style>
    </nav>
  )
}
