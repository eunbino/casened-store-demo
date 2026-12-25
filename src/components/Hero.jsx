import { asset } from '../lib/assets'

/**
 * Hero: one static image (the LCP element), a 6–8 word headline and one button.
 * No slider, no autoplay.
 */
export default function Hero({ onShopCases }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="pt-4 md:pt-6">
      <div className="wrap">
        <div className="flex flex-col overflow-hidden rounded-2xl bg-[#efe9df] md:grid md:grid-cols-12 md:items-stretch">
          <div className="order-2 flex flex-col justify-center px-6 pb-7 pt-6 md:order-1 md:col-span-7 md:px-12 md:py-14 xl:px-16">
            <p className="eyebrow">CASENED · Direct to you</p>
            <h1
              id="hero-title"
              className="mt-3 text-[28px] font-bold leading-[1.15] text-ink md:text-[42px] md:leading-[1.08]"
            >
              A perfect fit for every phone.
            </h1>
            <p className="mt-3 max-w-md text-base text-ink-soft md:text-lg">
              Cases, screen protectors and MagSafe essentials — matched to your exact model in two taps.
            </p>
            <div className="mt-6">
              <a
                id="hero-cta"
                href="#shop"
                onClick={onShopCases}
                className="btn btn-primary w-full md:w-auto md:px-8"
              >
                Shop cases
              </a>
            </div>
            <p className="mt-4 text-sm text-ink-soft">Free shipping over ₹799 · COD available · 7-day returns</p>
          </div>
          <div className="relative order-1 aspect-[5/4] md:order-2 md:col-span-5 md:aspect-auto md:min-h-[460px]">
            <picture>
              <source media="(min-width: 768px)" srcSet={asset('images/hero.webp')} type="image/webp" />
              <img
                id="hero-img"
                src={asset('images/hero-mobile.webp')}
                width="800"
                height="1000"
                alt="A hand holding a phone in a CASENED clear case against warm linen"
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-[50%_38%] md:object-[62%_50%]"
              />
            </picture>
          </div>
        </div>
      </div>
    </section>
  )
}
