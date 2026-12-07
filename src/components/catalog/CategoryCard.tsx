import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { Category } from '@/types'

interface CategoryCardProps {
  category: Category
  itemCount?: number
}

export function CategoryCard({ category, itemCount }: CategoryCardProps) {
  return (
    <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
      <Link
        to={`/category/${category.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white p-2.5 shadow-soft ring-1 ring-cocoa-950/5 transition-shadow hover:shadow-card"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ivory-200">
          <img
            src={category.imageUrl}
            alt={`${category.name} (illustrative image)`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {typeof itemCount === 'number' && (
            <span className="absolute right-2 top-2 rounded-full bg-cocoa-950/80 px-2 py-0.5 text-[10px] font-bold text-ivory-100 backdrop-blur-sm">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>
        <div className="px-1 pt-2.5">
          <h3 className="text-sm font-extrabold leading-tight text-cocoa-950 group-hover:text-berry-600">
            {category.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-cocoa-600">{category.description}</p>
        </div>
      </Link>
    </motion.div>
  )
}
