import { CATEGORIES } from '../data/catalog'
import { Icon } from './icons'

const TILE_META = {
  cases: { icon: 'case', blurb: 'Clear, silicone, rugged & more' },
  'screen-protectors': { icon: 'screen', blurb: 'Tempered glass & privacy' },
  'camera-lens-protectors': { icon: 'lens', blurb: 'Metal-ring lens guards' },
  magsafe: { icon: 'magnet', blurb: 'Grips, stands & magnetic' },
  bundles: { icon: 'bundle', blurb: 'Case + protection, save more' },
  new: { icon: 'sparkle', blurb: 'Fresh this season' },
}

/** Six tiles: 2 columns on mobile, 3 on tablet, 6 across on desktop. */
export default function CategoryTiles({ active, counts, onSelect }) {
  return (
    <section id="categories" aria-labelledby="categories-title" className="scroll-mt-28 pt-8 md:scroll-mt-32 md:pt-12">
      <div className="wrap">
        <h2 id="categories-title" className="text-[22px] font-bold text-ink">
          Shop by category
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const meta = TILE_META[cat.id]
            const isActive = active === cat.id
            return (
              <button
                key={cat.id}
                id={`tile-${cat.id}`}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(cat.id)}
                className={`flex min-h-[112px] flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-colors duration-150 md:p-4 ${
                  isActive
                    ? 'border-brand bg-brand-tint ring-1 ring-brand'
                    : 'border-line bg-surface hover:border-ink'
                }`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    isActive ? 'bg-brand text-white' : 'bg-paper text-brand'
                  }`}
                >
                  <Icon name={meta.icon} size={22} />
                </span>
                <span className="mt-2 block">
                  <span className="block text-base font-semibold leading-tight text-ink">{cat.label}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">
                    {counts[cat.id]} {counts[cat.id] === 1 ? 'product' : 'products'}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
