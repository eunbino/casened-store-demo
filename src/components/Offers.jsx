import { OFFER_LINES } from '../data/content'
import { Icon } from './icons'
import ProductCard from './ProductCard'

/** Offers & bundles: live bundle deals in the same 4:5 card language. */
export default function Offers({ bundles, onOpenProduct, onQuickAdd, onShopBundles }) {
  return (
    <section id="offers" aria-labelledby="offers-title" className="scroll-mt-28 pt-12 md:scroll-mt-32 md:pt-16">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div>
            <p className="eyebrow">Buy together, save more</p>
            <h2 id="offers-title" className="mt-1 text-[22px] font-bold text-ink md:text-[26px]">
              Offers &amp; bundles
            </h2>
          </div>
          <button
            id="shop-bundles-btn"
            type="button"
            onClick={onShopBundles}
            className="btn btn-secondary h-11 px-4 text-sm"
          >
            See all bundles
            <Icon name="arrowRight" size={16} />
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-12 md:gap-5">
          <div className="flex flex-col justify-between rounded-2xl bg-ink p-5 text-white md:col-span-4 md:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/60">Bundle deal</p>
              <p className="mt-2 text-[22px] font-bold leading-tight">Save up to 46% when the case and the protection ship together.</p>
              <ul className="mt-4 space-y-2.5">
                {OFFER_LINES.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-base text-white/90">
                    <Icon name="check" size={18} strokeWidth={2.2} className="mt-1 shrink-0 text-white" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={onShopBundles}
              className="btn mt-6 w-full bg-white text-ink hover:bg-white/90 md:w-auto md:self-start md:px-6"
            >
              Shop bundles
            </button>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:col-span-8 md:gap-x-5">
            {bundles.map((product) => (
              <ProductCard key={product.id} product={product} onOpen={onOpenProduct} onQuickAdd={onQuickAdd} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
