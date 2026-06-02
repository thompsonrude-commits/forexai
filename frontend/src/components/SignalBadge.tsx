interface Props {
  signal: 'BUY' | 'SELL' | 'HOLD' | string
  confidence?: number
  size?: 'sm' | 'md' | 'lg'
}

export default function SignalBadge({ signal, confidence, size = 'md' }: Props) {
  const cls = signal === 'BUY' ? 'badge-buy' : signal === 'SELL' ? 'badge-sell' : 'badge-hold'
  const sizeMap = { sm: 'text-xs px-1.5 py-0.5', md: 'text-sm px-2.5 py-1', lg: 'text-base px-3 py-1.5' }

  return (
    <span className={`${cls} ${sizeMap[size]} font-bold rounded-md inline-flex items-center gap-1`}>
      {signal === 'BUY' ? '▲' : signal === 'SELL' ? '▼' : '◆'} {signal}
      {confidence !== undefined && (
        <span className="opacity-70 font-normal text-xs ml-1">{confidence}%</span>
      )}
    </span>
  )
}
