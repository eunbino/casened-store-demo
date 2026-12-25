import { useEffect, useMemo, useRef, useState } from 'react'
import { BRAND_BY_ID, compatibleModels, productFitsModel } from '../data/catalog'
import { inr } from '../lib/format'
import { normalize } from '../lib/search'
import { Icon } from './icons'

/**
 * Quick-add bottom sheet. A case is made for one exact phone model, so the
 * shopper picks a model before anything can be added to the bag.
 */
export default function ModelSheet({ product, rememberedModelId, onClose, onConfirm }) {
  const compatible = useMemo(() => compatibleModels(product), [product])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(() =>
    rememberedModelId && productFitsModel(product, rememberedModelId) ? rememberedModelId : null
  )
  const searchRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    panelRef.current?.focus()
    const id = window.requestAnimationFrame(() => searchRef.current?.focus())
    return () => window.cancelAnimationFrame(id)
  }, [])

  const q = normalize(query)
  const filtered = q ? compatible.filter((m) => normalize(m.name).includes(q) || normalize(m.series).includes(q)) : compatible

  return (
    <div
      id="model-sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="model-sheet-title"
      className="fixed inset-0 z-[70]"
    >
      <div className="anim-fade absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="anim-sheet absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] w-full max-w-[560px] flex-col rounded-t-2xl bg-surface shadow-xl outline-none md:bottom-6 md:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 pb-3 pt-5">
          <div className="min-w-0">
            <h2 id="model-sheet-title" className="text-[22px] font-bold leading-tight text-ink">
              Choose your phone model
            </h2>
            <p className="mt-1 text-sm text-ink-soft">{product.title}</p>
          </div>
          <button type="button" className="icon-btn -mr-2 -mt-1 shrink-0" onClick={onClose} aria-label="Close model picker">
            <Icon name="close" size={22} />
          </button>
        </div>

        <div className="px-5 pt-3">
          <label htmlFor="model-sheet-search" className="sr-only">
            Search your phone model
          </label>
          <div className="relative">
            <Icon name="search" size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
            <input
              id="model-sheet-search"
              ref={searchRef}
              type="search"
              autoComplete="off"
              className="field pl-10"
              placeholder="Search your model — e.g. 16 Pro"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-soft">
            <Icon name="info" size={16} className="mt-0.5 shrink-0" />
            A case fits one exact model, so we ask before adding it to your bag.
          </p>
        </div>

        <div
          id="model-sheet-list"
          className="mt-2 flex-1 overflow-y-auto px-5 pb-3"
          role="listbox"
          aria-label="Compatible models"
        >
          {filtered.map((m) => {
            const active = selected === m.id
            return (
              <button
                key={m.id}
                type="button"
                role="option"
                aria-selected={active}
                data-model={m.id}
                onClick={() => setSelected(m.id)}
                className={`mt-2 flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-base transition-colors duration-150 ${
                  active ? 'border-brand bg-brand-tint font-semibold text-ink' : 'border-line bg-surface text-ink hover:border-ink'
                }`}
              >
                <span className="min-w-0">
                  <span className="block">{m.name}</span>
                  <span className="block text-sm font-normal text-ink-soft">
                    {BRAND_BY_ID[m.brand].label} · {m.series}
                  </span>
                </span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    active ? 'border-brand bg-brand text-white' : 'border-line-strong'
                  }`}
                >
                  {active && <Icon name="check" size={13} strokeWidth={2.4} />}
                </span>
              </button>
            )
          })}
          {filtered.length === 0 && (
            <p className="py-6 text-center text-base text-ink-soft">
              No model matches “{query.trim()}”. Try “16 Pro” or “S25”.
            </p>
          )}
        </div>

        <div className="border-t border-line bg-surface px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 md:rounded-b-2xl">
          <button
            id="sheet-add-btn"
            type="button"
            className="btn btn-primary w-full"
            disabled={!selected}
            onClick={() => selected && onConfirm({ product, modelId: selected })}
          >
            {selected ? `Add to bag · ${inr(product.price)}` : 'Select a model to continue'}
          </button>
        </div>
      </div>
    </div>
  )
}
