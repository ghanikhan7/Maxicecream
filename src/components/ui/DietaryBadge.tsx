import type { DietaryType } from '@/types'

export function DietaryBadge({
  dietary,
  showLabel = false,
}: {
  dietary: DietaryType
  showLabel?: boolean
}) {
  const isVeg = dietary === 'veg'
  return (
    <span className="inline-flex items-center gap-1.5" title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}>
      <span
        className={`grid size-4 place-items-center rounded-[4px] border-[1.5px] bg-white ${
          isVeg ? 'border-pistachio-600' : 'border-nonveg-600'
        }`}
      >
        {isVeg ? (
          <span className="size-2 rounded-full bg-pistachio-600" />
        ) : (
          <span className="size-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-nonveg-600" />
        )}
      </span>
      {showLabel && (
        <span className={`text-xs font-semibold ${isVeg ? 'text-pistachio-600' : 'text-nonveg-600'}`}>
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  )
}
