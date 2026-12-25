import { useEffect, useState } from 'react'
import { BRANDS, MODELS } from '../data/catalog'
import { Icon } from './icons'

/**
 * "Find your case" — the most important block. Brand dropdown, then model
 * dropdown, then Show cases. Remembers the last model chosen (stored in App).
 */
export default function ModelFinder({ selectedModel, onSelectModel }) {
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!selectedModel) return
    setBrand(selectedModel.brand)
    setModel(selectedModel.id)
  }, [selectedModel])

  const models = brand ? MODELS.filter((m) => m.brand === brand) : []

  function handleBrandChange(event) {
    setBrand(event.target.value)
    setModel('')
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!brand || !model) {
      setError('Choose a brand and a model first.')
      return
    }
    setError('')
    onSelectModel(model)
  }

  return (
    <section id="finder" aria-labelledby="finder-title" className="scroll-mt-28 pt-4 md:scroll-mt-32 md:pt-6">
      <div className="wrap">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border-2 border-brand bg-brand-tint p-4 md:p-6"
        >
          <div className="md:flex md:items-end md:justify-between md:gap-8">
            <div className="md:max-w-sm">
              <p className="eyebrow">Two taps, exact fit</p>
              <h2 id="finder-title" className="mt-1 text-[22px] font-bold text-ink">
                Find your case
              </h2>
              <p className="mt-1 text-base text-ink-soft">
                Pick your brand and model — we’ll show only what fits your phone.
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 md:mt-0 md:w-[420px]">
              <div>
                <label htmlFor="brand-select" className="sr-only">
                  Brand
                </label>
                <select
                  id="brand-select"
                  className="field"
                  value={brand}
                  onChange={handleBrandChange}
                  aria-label="Brand"
                >
                  <option value="">Brand</option>
                  {BRANDS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="model-select" className="sr-only">
                  Model
                </label>
                <select
                  id="model-select"
                  className="field"
                  value={model}
                  onChange={(e) => {
                    setModel(e.target.value)
                    setError('')
                  }}
                  disabled={!brand}
                  aria-label="Model"
                >
                  <option value="">{brand ? 'Model' : 'Choose brand'}</option>
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-3 md:mt-4 md:flex md:items-center md:justify-end md:gap-3">
            <button id="show-cases-btn" type="submit" className="btn btn-primary w-full md:w-auto md:min-w-[200px]">
              Show cases
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm font-semibold text-err md:text-right">
              {error}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
