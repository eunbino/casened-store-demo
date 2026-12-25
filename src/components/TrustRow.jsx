import { TRUST_POINTS } from '../data/content'
import { Icon } from './icons'

/** Trust row: four icons with short labels — only promises the store keeps. */
export default function TrustRow() {
  return (
    <section id="trust" aria-labelledby="trust-title" className="scroll-mt-28 pt-12 md:scroll-mt-32 md:pt-16">
      <div className="wrap">
        <h2 id="trust-title" className="text-[22px] font-bold text-ink">
          Why buy from CASENED
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {TRUST_POINTS.map((point) => (
            <div key={point.id} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5 md:p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand">
                <Icon name={point.icon} size={22} />
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold leading-tight text-ink">{point.title}</p>
                <p className="mt-0.5 text-sm leading-snug text-ink-soft">{point.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
