import { pctOff } from '../data/catalog'
import { asset } from '../lib/assets'
import { inr, reviewCount } from '../lib/format'
import { StarIcon } from './icons'

/**
 * Product card: fixed 4:5 image, badge top-left (New, % off), title in two
 * lines at most, rating, price block and a Quick add button. A case cannot be
 * added without a model — App opens the model picker sheet when needed.
 */
export default function ProductCard({ product, onOpen, onQuickAdd, priority = false }) {
  const off = pctOff(product)
  return (
    <article className="product-card group flex flex-col" data-product={product.id}>
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(product)}
          className="block w-full overflow-hidden rounded-xl bg-photo"
          aria-label={`View ${product.title}`}
        >
          <img
            src={asset(product.image)}
            alt={product.alt}
            width="800"
            height="1000"
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="aspect-[4/5] w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </button>
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
          {product.isNew && <span className="badge bg-brand text-white">New</span>}
          <span className="badge bg-sale text-white">{off}% OFF</span>
        </div>
      </div>

      <div className="mt-2.5 flex flex-1 flex-col">
        <h3 className="clamp-2 min-h-[2.75em] text-base font-medium leading-[1.375] text-ink">
          <button type="button" onClick={() => onOpen(product)} className="text-left hover:underline">
            {product.title}
          </button>
        </h3>

        <div className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
          <StarIcon size={14} className="text-[#c2710c]" />
          <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
          <span>({reviewCount(product.reviews)})</span>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[20px] font-bold leading-none text-ink">{inr(product.price)}</span>
          <span className="text-sm text-ink-soft line-through">{inr(product.mrp)}</span>
          <span className="text-sm font-semibold text-sale">{off}% off</span>
        </div>

        <div className="mt-auto pt-3">
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="btn btn-soft quick-add w-full px-2 text-[15px]"
            aria-label={`Quick add ${product.title}`}
          >
            Quick add
          </button>
        </div>
      </div>
    </article>
  )
}
