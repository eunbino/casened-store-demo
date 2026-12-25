import { Icon } from './icons'

/**
 * Header: logo, search (always visible), account (demo), cart with item count,
 * and the remembered-phone chip under the bar. Sticky on scroll up.
 */
export default function Header({
  hidden,
  rememberedModel,
  cartCount,
  onOpenSearch,
  onOpenCart,
  onAccount,
  onPhoneChip,
}) {
  return (
    <header
      id="site-header"
      className={`sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur transition-transform duration-200 ease-out ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="wrap flex h-14 items-center justify-between gap-2 md:h-16">
        <a
          href="#top"
          className="text-[22px] font-bold leading-none tracking-[0.16em] text-ink md:text-[24px]"
          aria-label="CASENED — back to top"
        >
          CASENED
        </a>
        <div className="flex items-center gap-0.5">
          <button
            id="header-search-btn"
            type="button"
            className="icon-btn"
            aria-label="Search models, cases and protectors"
            onClick={onOpenSearch}
          >
            <Icon name="search" size={22} />
          </button>
          <button
            id="account-btn"
            type="button"
            className="icon-btn"
            aria-label="Account (demo)"
            onClick={onAccount}
          >
            <Icon name="user" size={22} />
          </button>
          <button
            id="cart-btn"
            type="button"
            className="icon-btn relative"
            aria-label={`Open bag, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            onClick={onOpenCart}
          >
            <Icon name="bag" size={22} />
            {cartCount > 0 && (
              <span
                id="cart-count"
                className="absolute right-0 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold leading-none text-white"
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
      <div className="wrap pb-2">
        <button
          id="phone-chip"
          type="button"
          onClick={onPhoneChip}
          className="relative inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-line-strong bg-surface px-3 text-sm text-ink transition-colors after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] hover:border-ink"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
          {rememberedModel ? (
            <>
              <span className="truncate">
                Your phone: <strong className="font-semibold">{rememberedModel.name}</strong>
              </span>
              <span className="shrink-0 text-brand underline underline-offset-2">change</span>
            </>
          ) : (
            <span className="truncate">
              Find your phone <span className="text-brand underline underline-offset-2">choose model</span>
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
