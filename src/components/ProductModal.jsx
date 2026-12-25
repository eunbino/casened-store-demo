import { useEffect, useMemo, useRef, useState } from 'react'
import { compatibleModels, pctOff, productFitsModel } from '../data/catalog'
import { TRUST_POINTS } from '../data/content'
import { asset } from '../lib/assets'
import { clamp, inr, reviewCount } from '../lib/format'
import { normalize } from '../lib/search'
import { Icon, StarIcon } from './icons'

const CATEGORY_LABEL = {
  cases: 'Cases',
  'screen-protectors': 'Screen protectors',
  'camera-lens-protectors': 'Camera lens protectors',
  magsafe: 'MagSafe',
  bundles: 'Bundles',
}

function Accordion({ title, children, defaultOpen = false }) {
  return (
    <details className="group border-b border-line" open={defaultOpen}>
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 py-3 text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <Icon name="chevronDown" size={20} className="shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180" />
      </summary>
      <div className="pb-4 text-base text-ink-soft">{children}</div>
    </details>
  )
}

/**
 * Product detail dialog: fixed 4:5 photo, price block, model selector
 * (pre-filled from the remembered phone), colour swatches, quantity,
 * Add to bag / Buy now, trust icons and spec accordions.
 */
export default function ProductModal({ product, rememberedModelId, onClose, onAddToBag }) {
  const compatible = useMemo(() => compatibleModels(product), [product])
  const [modelId, setModelId] = useState(() =>
    rememberedModelId && productFitsModel(product, rememberedModelId) ? rememberedModelId : null
  )
  const [modelQuery, setModelQuery] = useState('')
  const [colorName, setColorName] = useState(product.colors[0]?.name ?? '')
  const [qty, setQty] = useState(1)
  const [modelError, setModelError] = useState(false)
  const dialogRef = useRef(null)
  const pickerRef = useRef(null)
  const modelSearchRef = useRef(null)

  useEffect(() => {
    dialogRef.current?.focus()
  }, [])

  const q = normalize(modelQuery)
  const filteredModels = q
    ? compatible.filter((m) => normalize(m.name).includes(q) || normalize(m.series).includes(q))
    : compatible

  const off = pctOff(product)
  const selectedModel = modelId ? compatible.find((m) => m.id === modelId) : null

  function changeQty(delta) {
    setQty((value) => clamp(value + delta, 1, 10))
  }

  function pickModel(id) {
    setModelId(id)
    setModelError(false)
    setModelQuery('')
  }

  function handleAdd(buyNow) {
    if (!modelId) {
      setModelError(true)
      setModelQuery('')
      window.requestAnimationFrame(() => {
        pickerRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
        modelSearchRef.current?.focus({ preventScroll: true })
      })
      return
    }
    onAddToBag({ product, modelId, colorName, qty, buyNow })
  }

  return (
    <div
      id="product-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-[60] flex items-stretch justify-center md:items-center md:p-6"
    >
      <div className="anim-fade absolute inset-0 bg-ink/55" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="anim-sheet relative flex h-[100dvh] w-full max-w-[1040px] flex-col overflow-hidden bg-surface outline-none md:h-auto md:max-h-[92vh] md:rounded-2xl md:shadow-xl"
      >
        <div className="relative flex shrink-0 items-center justify-between border-b border-line bg-surface px-4 py-1.5 md:px-6">
          <p className="truncate text-sm text-ink-soft">
            Home <span className="mx-1">/</span> {CATEGORY_LABEL[product.category] ?? 'Shop'}{' '}
            <span className="mx-1">/</span> <span className="text-ink">{product.title.split(' — ')[0]}</span>
          </p>
          <button
            id="pd-close"
            type="button"
            className="icon-btn -mr-2 shrink-0 bg-surface"
            onClick={onClose}
            aria-label="Close product details"
          >
            <Icon name="close" size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="grid md:grid-cols-2 md:gap-8 md:p-6">
            {/* Gallery */}
            <div>
              <div className="relative overflow-hidden bg-photo md:rounded-xl">
                <img
                  src={asset(product.image)}
                  alt={product.alt}
                  width="800"
                  height="1000"
                  className="aspect-[4/5] w-full object-cover"
                />
                <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1">
                  {product.isNew && <span className="badge bg-brand text-white">New</span>}
                  <span className="badge bg-sale text-white">{off}% OFF</span>
                </div>
              </div>
              <p className="mt-2 hidden text-sm text-ink-soft md:block">
                SKU: {product.sku} · Inclusive of all taxes
              </p>
            </div>

            {/* Buy box */}
            <div className="px-4 pb-10 pt-4 md:px-0 md:pb-2 md:pt-0">
              <h2 id="product-modal-title" className="text-[22px] font-bold leading-snug text-ink md:text-[28px]">
                {product.title}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
                <span className="flex items-center gap-1">
                  <StarIcon size={15} className="text-[#c2710c]" />
                  <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
                </span>
                <span>·</span>
                <span>{reviewCount(product.reviews)} reviews</span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-[20px] font-bold text-ink">{inr(product.price)}</span>
                <span className="text-base text-ink-soft line-through">{inr(product.mrp)}</span>
                <span className="text-base font-semibold text-sale">{off}% off</span>
                <span className="w-full text-sm text-ink-soft">Inclusive of all taxes</span>
              </div>

              {/* Model selector — required */}
              <div ref={pickerRef} id="pd-model-picker" className="mt-4 rounded-xl border border-line bg-paper p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="pd-model-search" className="text-base font-semibold text-ink">
                    Phone model <span className="font-normal text-sale">(required)</span>
                  </label>
                  {selectedModel && (
                    <span id="pd-fits-line" className="flex items-center gap-1 text-sm font-semibold text-ok">
                      <Icon name="check" size={16} strokeWidth={2.2} />
                      Fits {selectedModel.name}
                    </span>
                  )}
                </div>
                <div className="relative mt-2">
                  <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
                  <input
                    id="pd-model-search"
                    ref={modelSearchRef}
                    type="search"
                    autoComplete="off"
                    className="field h-11 bg-surface pl-9 text-[15px]"
                    placeholder="Search or choose your model"
                    value={modelQuery}
                    onChange={(e) => setModelQuery(e.target.value)}
                    aria-describedby={modelError ? 'pd-model-error' : undefined}
                  />
                </div>
                <div
                  id="pd-model-list"
                  role="listbox"
                  aria-label="Compatible phone models"
                  className="mt-2 flex max-h-[176px] flex-wrap gap-2 overflow-y-auto pr-1"
                >
                  {filteredModels.map((m) => {
                    const active = modelId === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-model={m.id}
                        onClick={() => pickModel(m.id)}
                        className={`h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                          active
                            ? 'border-brand bg-brand text-white'
                            : 'border-line-strong bg-surface text-ink hover:border-ink'
                        }`}
                      >
                        {m.name}
                      </button>
                    )
                  })}
                  {filteredModels.length === 0 && (
                    <p className="py-1 text-sm text-ink-soft">
                      No model matches “{modelQuery.trim()}”. Clear the search to see all {compatible.length} models.
                    </p>
                  )}
                </div>
                {modelError && (
                  <p id="pd-model-error" role="alert" className="mt-2 text-sm font-semibold text-err">
                    Choose your phone model to continue.
                  </p>
                )}
              </div>

              {/* Colour swatches */}
              {product.colors.length > 0 && (
                <div className="mt-4">
                  <p className="text-base font-semibold text-ink">
                    Colour: <span className="font-normal text-ink-soft">{colorName}</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Colour">
                    {product.colors.map((c) => {
                      const active = colorName === c.name
                      return (
                        <button
                          key={c.name}
                          type="button"
                          aria-label={c.name}
                          aria-pressed={active}
                          onClick={() => setColorName(c.name)}
                          className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
                            active ? 'border-brand' : 'border-transparent hover:border-line-strong'
                          }`}
                        >
                          <span
                            className="h-7 w-7 rounded-full border border-black/10"
                            style={{ backgroundColor: c.hex }}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Quantity + actions */}
              <div className="mt-4 flex items-stretch gap-2">
                <div className="flex h-12 items-center rounded-lg border border-line-strong bg-surface" role="group" aria-label="Quantity">
                  <button
                    type="button"
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-ink"
                    onClick={() => changeQty(-1)}
                    aria-label="Decrease quantity"
                  >
                    <Icon name="minus" size={18} />
                  </button>
                  <span className="w-7 text-center text-base font-semibold" aria-live="polite">
                    {qty}
                  </span>
                  <button
                    type="button"
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-ink"
                    onClick={() => changeQty(1)}
                    aria-label="Increase quantity"
                  >
                    <Icon name="plus" size={18} />
                  </button>
                </div>
                <button id="pd-add-btn" type="button" className="btn btn-primary flex-1 px-3" onClick={() => handleAdd(false)}>
                  Add to bag
                </button>
              </div>
              <button id="pd-buy-btn" type="button" className="btn btn-secondary mt-2 w-full" onClick={() => handleAdd(true)}>
                Buy now
              </button>

              {/* Trust icons */}
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-line bg-surface p-3">
                {TRUST_POINTS.map((t) => (
                  <div key={t.id} className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand">
                      <Icon name={t.icon} size={18} />
                    </span>
                    <span className="text-sm font-medium leading-tight text-ink">{t.title}</span>
                  </div>
                ))}
              </div>

              {/* Key benefits */}
              <ul className="mt-4 space-y-2">
                {product.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-base text-ink">
                    <Icon name="check" size={18} strokeWidth={2.2} className="mt-1 shrink-0 text-brand" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {/* Accordions */}
              <div className="mt-4 border-t border-line">
                <Accordion title="Description" defaultOpen>
                  <p>{product.description}</p>
                </Accordion>
                <Accordion title="Material & protection">
                  <dl className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-2 text-base">
                    <dt className="text-ink-soft">Material</dt>
                    <dd className="text-ink">{product.material}</dd>
                    <dt className="text-ink-soft">Thickness</dt>
                    <dd className="text-ink">{product.thickness}</dd>
                    <dt className="text-ink-soft">Weight</dt>
                    <dd className="text-ink">{product.weight}</dd>
                    <dt className="text-ink-soft">MagSafe</dt>
                    <dd className="text-ink">{product.magsafe ? 'Built-in magnet array' : 'Not magnetic'}</dd>
                    <dt className="text-ink-soft">Warranty</dt>
                    <dd className="text-ink">{product.warrantyMonths} months</dd>
                  </dl>
                </Accordion>
                <Accordion title="Compatibility">
                  <p>
                    Fits:{' '}
                    <span className="font-medium text-ink">
                      {product.models.includes('universal') ? 'All iPhone and Galaxy models (magnetic cases)' : compatible.map((m) => m.name).join(', ')}
                    </span>
                  </p>
                  <p className="mt-2">Not sure? Use “Find your case” above, or message us on WhatsApp.</p>
                </Accordion>
                <Accordion title="What’s in the box">
                  <p>{product.box}</p>
                </Accordion>
                <Accordion title="Warranty & returns">
                  <p>
                    {product.warrantyMonths}-month brand warranty against manufacturing defects. 7-day returns on unused
                    items in original packaging. Free shipping on prepaid orders above ₹799; COD available with a ₹49 fee.
                  </p>
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
