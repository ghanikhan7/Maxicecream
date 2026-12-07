import { Minus, Plus } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useUIStore } from '@/store/uiStore'

interface QuantityControlProps {
  productId: string
  productName: string
  disabled?: boolean
  size?: 'sm' | 'lg'
}

export function QuantityControl({
  productId,
  productName,
  disabled = false,
  size = 'sm',
}: QuantityControlProps) {
  const qty = useCartStore((s) => s.items[productId] ?? 0)
  const addItem = useCartStore((s) => s.addItem)
  const decrementItem = useCartStore((s) => s.decrementItem)
  const toast = useUIStore((s) => s.toast)

  const dims = size === 'lg' ? 'h-12 min-w-40 text-base' : 'h-9 min-w-[5.25rem] text-xs'

  if (disabled) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-xl border border-cocoa-200 bg-ivory-200 px-3 font-bold text-cocoa-400 ${dims}`}
      >
        Unavailable
      </span>
    )
  }

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(productId)
    if (qty === 0) toast(`${productName} added to cart`)
  }

  const handleDec = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    decrementItem(productId)
  }

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={handleAdd}
        className={`${dims} rounded-xl border-[1.5px] border-berry-500 bg-white px-4 font-extrabold tracking-wide text-berry-600 transition hover:bg-berry-500 hover:text-white active:scale-95`}
        aria-label={`Add ${productName} to cart`}
      >
        ADD
      </button>
    )
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`${dims} flex items-center justify-between rounded-xl bg-berry-500 font-extrabold text-white shadow-soft`}
    >
      <button
        type="button"
        onClick={handleDec}
        aria-label={`Decrease ${productName} quantity`}
        className="grid h-full w-8 place-items-center rounded-l-xl transition hover:bg-berry-600"
      >
        <Minus className="size-3.5" strokeWidth={3} />
      </button>
      <span className="px-1 tabular-nums">{qty}</span>
      <button
        type="button"
        onClick={handleAdd}
        aria-label={`Increase ${productName} quantity`}
        className="grid h-full w-8 place-items-center rounded-r-xl transition hover:bg-berry-600"
      >
        <Plus className="size-3.5" strokeWidth={3} />
      </button>
    </div>
  )
}
