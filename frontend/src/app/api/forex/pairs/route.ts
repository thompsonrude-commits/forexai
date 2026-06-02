import { NextResponse } from 'next/server'

export const runtime = 'edge'

export async function GET() {
  return NextResponse.json({
    pairs: [
      'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF',
      'AUD/USD', 'USD/CAD', 'NZD/USD', 'EUR/GBP',
      'EUR/JPY', 'GBP/JPY', 'USD/ZAR', 'EUR/CAD',
    ]
  })
}
