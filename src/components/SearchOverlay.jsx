import { useEffect, useMemo, useRef, useState } from 'react'
import { MODEL_BY_ID, PRODUCTS, modelName } from '../data/catalog'
import { asset } from '../lib/assets'
import { inr, reviewCount } from '../lib/format'
import { searchCatalog } from '../lib/search'
import { Icon, StarIcon } from './icons'

const QUICK_QUERIES = ['16pro', 'ip 16 pro', 's25 ultra', 'screen protector', 'magsafe']
const FALLBACK_MODELS = ['iphone-16-pro', 'iphone-16', 'iphone-15', 'galaxy-s25-ultra', 'galaxy-s25', 'galaxy-s24']
const BESTSELLERS = [...PRODUCTS].sort((a, b) => a.rank - b.rank).slice(0, 4)

/**
 * Predictive search overlay. Starts after 3 characters: model collections
 * first, then products, then pages. No-result searches never show an empty
 * page — they fall back to the model finder and bestsellers.
 */
export default function SearchOverlay({ onClose, onPickModel, onPickProduct, onPickPage }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const results = useMemo(() => searchCatalog(query), [query])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => inputRef.current?.focus())
    return () => window.cancelAnimationFrame(id)
  }, [])

  const trimmed = query.trim()
  const tooShort = trimmed.length > 0 && trimmed.replace(/[^a-zA-Z0-9]/g, '').length < 3

  return (
    <div id="search-overlay" role="dialog" aria-modal="true" aria-label="Search CASENED" className="fixed inset-0 z-50">
      <div className="anim-fade absolute inset-0 bg-ink/45" onClick={onClose} aria-hidden="true" />
      <div className="anim-sheet relative mx-auto flex h-[100dvh] w-full max-w-[760px] flex-col bg-paper md:mt-10 md:h-auto md:max-h-[86vh] md:rounded-2xl md:shadow-xl">
        <div className="flex items-center gap-1 border-b border-line px-2 py-2 md:px-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-soft">
            <Icon name="search" size={22} />
          </span>
          <label htmlFor="search-input" className="sr-only">
            Search phone models, cases and protectors
          </label>
          <input
            id="search-input"
            ref={inputRef}
            type="search"
            inputMode="search"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="search"
            placeholder="Search models, cases, protectors…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-soft focus-visible:outline-none"
          />
          <button type="button" className="icon-btn shrink-0" onClick={onClose} aria-label="Close search">
            <Icon name="close" size={22} />
          </button>
        </div>

        <div id="search-results" className="flex-1 overflow-y-auto px-4 pb-10 pt-3 md:px-6">
          {trimmed.length === 0 && (
            <div>
              <p className="text-base text-ink-soft">
                Type at least 3 characters. Try a model, a short form like <strong className="text-ink">16pro</strong>{' '}
                or <strong className="text-ink">ip 16 pro</strong>, or what you need.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_QUERIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuery(q)}
                    className="h-11 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tooShort && (
            <p className="text-base text-ink-soft">
              Keep typing — search starts at 3 characters. Try <strong className="text-ink">16pro</strong>.
            </p>
          )}

          {results && results.total === 0 && (
            <div id="search-empty">
              <p className="text-base text-ink">
                No matches for <strong className="font-semibold">“{trimmed}”</strong>. Pick your phone and we’ll show
                what fits.
              </p>

              <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-ink-soft">Find your model</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {FALLBACK_MODELS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onPickModel(id)}
                    className="h-11 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink"
                  >
                    {modelName(id)}
                  </button>
                ))}
              </div>

              <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-ink-soft">Bestsellers</h3>
              <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-surface">
                {BESTSELLERS.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => onPickProduct(product)}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-paper"
                    >
                      <img
                        src={asset(product.image)}
                        alt=""
                        width="48"
                        height="60"
                        className="h-[60px] w-12 shrink-0 rounded-md bg-photo object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="clamp-2 block text-base font-medium leading-snug text-ink">
                          {product.title}
                        </span>
                        <span className="mt-0.5 block text-sm font-bold text-ink">{inr(product.price)}</span>
                      </span>
                      <Icon name="chevronRight" size={18} className="shrink-0 text-ink-soft" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results && results.total > 0 && (
            <div>
              {results.hasTypo && (
                <p className="mb-2 text-sm text-ink-soft">
                  Showing closest matches for <strong className="text-ink">“{trimmed}”</strong>
                </p>
              )}

              {results.models.length > 0 && (
                <section aria-labelledby="sr-models">
                  <h3 id="sr-models" className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
                    Phone collections
                  </h3>
                  <ul id="search-models" className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                    {results.models.map(({ model }) => (
                      <li key={model.id}>
                        <button
                          type="button"
                          onClick={() => onPickModel(model.id)}
                          className="flex min-h-[56px] w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-paper"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand">
                            <Icon name="case" size={20} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-semibold text-ink">{model.name} cases</span>
                            <span className="block text-sm text-ink-soft">{model.series}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand">
                            View <Icon name="arrowRight" size={16} />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {results.products.length > 0 && (
                <section aria-labelledby="sr-products" className="mt-5">
                  <h3 id="sr-products" className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
                    Products
                  </h3>
                  <ul id="search-products" className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                    {results.products.map(({ product }) => (
                      <li key={product.id}>
                        <button
                          type="button"
                          onClick={() => onPickProduct(product)}
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-paper"
                        >
                          <img
                            src={asset(product.image)}
                            alt=""
                            width="48"
                            height="60"
                            className="h-[60px] w-12 shrink-0 rounded-md bg-photo object-cover"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="clamp-2 block text-base font-medium leading-snug text-ink">
                              {product.title}
                            </span>
                            <span className="mt-0.5 flex items-center gap-2 text-sm text-ink-soft">
                              <StarIcon size={12} className="text-[#c2710c]" />
                              {product.rating.toFixed(1)} ({reviewCount(product.reviews)})
                              <span className="font-bold text-ink">{inr(product.price)}</span>
                            </span>
                          </span>
                          <Icon name="chevronRight" size={18} className="shrink-0 text-ink-soft" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {results.pages.length > 0 && (
                <section aria-labelledby="sr-pages" className="mt-5">
                  <h3 id="sr-pages" className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
                    Pages
                  </h3>
                  <ul id="search-pages" className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                    {results.pages.map(({ page }) => (
                      <li key={page.id}>
                        <button
                          type="button"
                          onClick={() => onPickPage(page.href)}
                          className="flex min-h-[52px] w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-paper"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-ink-soft">
                            <Icon name="info" size={18} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-medium text-ink">{page.title}</span>
                            <span className="block text-sm text-ink-soft">{page.desc}</span>
                          </span>
                          <Icon name="chevronRight" size={18} className="shrink-0 text-ink-soft" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
