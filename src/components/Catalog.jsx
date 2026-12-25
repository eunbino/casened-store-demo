import { CATEGORIES } from '../data/catalog'
import { Icon } from './icons'
import ProductCard from './ProductCard'

const SORT_OPTIONS = [
  { id: 'bestselling', label: 'Bestselling' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'rating', label: 'Top rated' },
]

const CATEGORY_TITLES = {
  all: 'Shop all cases & protectors',
  cases: 'Phone cases',
  'screen-protectors': 'Screen protectors',
  'camera-lens-protectors': 'Camera lens protectors',
  magsafe: 'MagSafe essentials',
  bundles: 'Bundles & savings',
  new: 'New arrivals',
}

/**
 * Catalogue grid (2 columns on mobile, 4 on desktop, fixed 4:5 cards).
 * When a phone is remembered the grid is scoped to that model, and the model
 * bar lets the shopper switch phones without going back to the top.
 */
export default function Catalog({
  products,
  totalCount,
  model,
  category,
  sort,
  onCategory,
  onSort,
  onOpenProduct,
  onQuickAdd,
  onChangeModel,
}) {
  const title = model
    ? `${model.name} cases & protectors`
    : CATEGORY_TITLES[category] ?? CATEGORY_TITLES.all

  return (
    <section id="shop" aria-labelledby="shop-title" className="scroll-mt-28 pt-10 md:scroll-mt-32 md:pt-14">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
          <div>
            <p className="eyebrow">{model ? 'Matched to your phone' : category === 'all' ? 'Full range' : 'Category'}</p>
            <h2 id="shop-title" className="mt-1 text-[22px] font-bold text-ink md:text-[26px]">
              {title}
            </h2>
            <p id="shop-count" className="mt-1 text-base text-ink-soft">
              {products.length} product{products.length === 1 ? '' : 's'}
              {model && products.length !== totalCount ? ` of ${totalCount}` : ''}
              {model ? ` for ${model.name}` : ''}
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-ink-soft">
            <span>Sort</span>
            <select
              id="sort-select"
              className="field h-11 w-auto min-w-[168px] text-[15px] font-medium"
              value={sort}
              onChange={(e) => onSort(e.target.value)}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {model && (
          <div
            id="model-bar"
            className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2"
          >
            <p className="text-base text-ink">
              Showing cases for <strong className="font-semibold">{model.name}</strong>
            </p>
            <button
              id="change-model-btn"
              type="button"
              onClick={onChangeModel}
              className="btn btn-secondary h-11 shrink-0 px-4 text-sm"
            >
              Change
            </button>
          </div>
        )}

        <div
          id="category-chips"
          className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
          role="group"
          aria-label="Filter by category"
        >
          <button
            id="chip-all"
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => onCategory('all')}
            className={`h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors duration-150 ${
              category === 'all'
                ? 'border-ink bg-ink text-white'
                : 'border-line-strong bg-surface text-ink hover:border-ink'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              id={`chip-${cat.id}`}
              type="button"
              aria-pressed={category === cat.id}
              onClick={() => onCategory(cat.id)}
              className={`h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors duration-150 ${
                category === cat.id
                  ? 'border-ink bg-ink text-white'
                  : 'border-line-strong bg-surface text-ink hover:border-ink'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {products.length > 0 ? (
          <div
            id="product-grid"
            className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4 xl:gap-x-6"
          >
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 4}
                onOpen={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        ) : (
          <div id="empty-state" className="mt-8 rounded-2xl border border-line bg-surface px-5 py-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-soft">
              <Icon name="search" size={22} />
            </span>
            <h3 className="mt-3 text-base font-semibold text-ink">No matches in this combination</h3>
            <p className="mt-1 text-base text-ink-soft">
              Try another category{model ? ` or see everything that fits the ${model.name}` : ''}.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-primary px-5" onClick={() => onCategory('all')}>
                Show all {model ? 'for this phone' : 'products'}
              </button>
              {model && (
                <button type="button" className="btn btn-secondary px-5" onClick={onChangeModel}>
                  Change phone
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
