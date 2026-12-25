import { REVIEWS, REVIEW_SUMMARY } from '../data/content'
import { Icon, StarIcon } from './icons'

function Stars({ rating }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} size={14} className={n <= rating ? 'text-[#c2710c]' : 'text-line-strong'} />
      ))}
    </span>
  )
}

/** Review summary and three text reviews, directly under the trust row. */
export default function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-28 pt-12 md:scroll-mt-32 md:pt-16">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <p className="eyebrow">Verified buyers</p>
            <h2 id="reviews-title" className="mt-1 text-[22px] font-bold text-ink md:text-[26px]">
              What shoppers are saying
            </h2>
          </div>
          <div className="flex items-center gap-2 text-base">
            <Stars rating={5} />
            <span className="font-bold text-ink">{REVIEW_SUMMARY.average}</span>
            <span className="text-ink-soft">average · {REVIEW_SUMMARY.total} reviews</span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3 md:gap-5">
          {REVIEWS.map((review) => (
            <figure key={review.id} className="flex flex-col rounded-2xl border border-line bg-surface p-4 md:p-5">
              <div className="flex items-center justify-between gap-2">
                <Stars rating={review.rating} />
                <span className="text-sm text-ink-soft">{review.date}</span>
              </div>
              <blockquote className="mt-2.5 flex-1 text-base text-ink">“{review.quote}”</blockquote>
              <figcaption className="mt-3 border-t border-line pt-3">
                <p className="flex items-center gap-1.5 text-base font-semibold text-ink">
                  {review.name}
                  <span className="flex items-center gap-1 text-sm font-medium text-ok">
                    <Icon name="check" size={14} strokeWidth={2.4} /> Verified buyer
                  </span>
                </p>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {review.city} · {review.product}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
