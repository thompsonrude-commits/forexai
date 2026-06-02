'use client'
import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [isIOS, setIsIOS] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true)
      return
    }

    // Check iOS
    const ios = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase())
    setIsIOS(ios)

    // Listen for install prompt (Chrome/Android/Windows)
    const handler = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => setInstalled(true))

    // Check if dismissed before
    if (localStorage.getItem('pwa-dismissed')) setDismissed(true)

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!installEvent) return
    await installEvent.prompt()
    const { outcome } = await installEvent.userChoice
    if (outcome === 'accepted') setInstalled(true)
    setInstallEvent(null)
  }

  const handleDismiss = () => {
    setDismissed(true)
    localStorage.setItem('pwa-dismissed', '1')
  }

  if (installed || dismissed) return null

  // Android/Windows install prompt
  if (installEvent) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-50 bg-bg-card border border-accent-blue/40 rounded-2xl p-4 shadow-2xl flex items-center gap-3 md:max-w-sm md:left-auto md:right-4">
        <div className="w-10 h-10 bg-accent-blue rounded-xl flex items-center justify-center flex-shrink-0">
          <Download className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-white font-semibold text-sm">Install ForexAI</p>
          <p className="text-slate-400 text-xs">Add to home screen for quick access</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleInstall}
            className="px-3 py-1.5 bg-accent-blue text-white text-xs font-semibold rounded-lg hover:bg-blue-600 transition">
            Install
          </button>
          <button onClick={handleDismiss} className="text-slate-500 hover:text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

  // iOS instructions
  if (isIOS) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-50 bg-bg-card border border-accent-blue/40 rounded-2xl p-4 shadow-2xl md:max-w-sm md:left-auto md:right-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-white font-semibold text-sm">Install ForexAI on iPhone</p>
          <button onClick={handleDismiss} className="text-slate-500 hover:text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-slate-400 text-xs leading-relaxed">
          Tap <span className="text-white font-medium">Share</span> (□↑) at the bottom of Safari, 
          then tap <span className="text-white font-medium">"Add to Home Screen"</span>
        </p>
      </div>
    )
  }

  return null
}
