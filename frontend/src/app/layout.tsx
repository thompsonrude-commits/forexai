import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import dynamic from 'next/dynamic'

const InstallPrompt = dynamic(() => import('@/components/InstallPrompt'), { ssr: false })

export const viewport: Viewport = {
  themeColor: '#3b82f6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export const metadata: Metadata = {
  title: 'ForexAI - Smart Forex Forecasting',
  description: 'AI-powered forex trading signals, technical analysis, and multi-horizon price forecasting',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ForexAI',
  },
  formatDetection: { telephone: false },
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-touch-icon.svg',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="ForexAI" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        {children}
        <InstallPrompt />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#131b2e',
              color: '#e2e8f0',
              border: '1px solid #1e2d4a',
            },
          }}
        />
      </body>
    </html>
  )
}
