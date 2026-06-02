import { OHLC } from './indicators'

const BASE = 'https://www.alphavantage.co/query'
const KEY  = process.env.ALPHA_VANTAGE_API_KEY || '2MKI9WU5H2NPFNFU'

export async function fetchDaily(from: string, to: string, outputsize = 'compact'): Promise<OHLC[]> {
  const url = `${BASE}?function=FX_DAILY&from_symbol=${from}&to_symbol=${to}&outputsize=${outputsize}&apikey=${KEY}`
  const res  = await fetch(url, { next: { revalidate: 300 } })
  const data = await res.json()

  const key = 'Time Series FX (Daily)'
  if (!data[key]) throw new Error(data['Note'] || data['Information'] || 'Alpha Vantage error')

  return Object.entries(data[key])
    .map(([date, v]: [string, any]) => ({
      time:  Math.floor(new Date(date).getTime() / 1000),
      open:  parseFloat(v['1. open']),
      high:  parseFloat(v['2. high']),
      low:   parseFloat(v['3. low']),
      close: parseFloat(v['4. close']),
    }))
    .sort((a, b) => a.time - b.time)
}

export async function fetchWeekly(from: string, to: string): Promise<OHLC[]> {
  const url = `${BASE}?function=FX_WEEKLY&from_symbol=${from}&to_symbol=${to}&apikey=${KEY}`
  const res  = await fetch(url, { next: { revalidate: 3600 } })
  const data = await res.json()

  const key = 'Time Series FX (Weekly)'
  if (!data[key]) throw new Error(data['Note'] || data['Information'] || 'Alpha Vantage error')

  return Object.entries(data[key])
    .map(([date, v]: [string, any]) => ({
      time:  Math.floor(new Date(date).getTime() / 1000),
      open:  parseFloat(v['1. open']),
      high:  parseFloat(v['2. high']),
      low:   parseFloat(v['3. low']),
      close: parseFloat(v['4. close']),
    }))
    .sort((a, b) => a.time - b.time)
}

export function parseSymbol(symbol: string): [string, string] {
  const parts = symbol.replace('-', '/').split('/')
  if (parts.length !== 2) throw new Error(`Invalid symbol: ${symbol}`)
  return [parts[0].toUpperCase(), parts[1].toUpperCase()]
}

export function synthesizeHourly(daily: OHLC[], hours = 120): OHLC[] {
  const records: OHLC[] = []
  const last10 = daily.slice(-10)

  for (const day of last10) {
    const range = day.high - day.low
    const step  = (day.close - day.open) / 24

    for (let h = 0; h < 24; h++) {
      const o = day.open + step * h
      const c = day.open + step * (h + 1)
      const noise = range * 0.02
      records.push({
        time:  day.time + h * 3600,
        open:  +o.toFixed(6),
        high:  +(Math.max(o, c) + noise).toFixed(6),
        low:   +(Math.min(o, c) - noise).toFixed(6),
        close: +c.toFixed(6),
      })
    }
  }

  return records.slice(-hours)
}
