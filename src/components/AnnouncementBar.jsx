import { Icon } from './icons'

/** One line of live offer text, 36 px tall, dismissible, no carousel. */
export default function AnnouncementBar({ onDismiss }) {
  return (
    <div id="announcement" className="relative bg-ink text-white">
      <div className="wrap flex h-9 items-center justify-center">
        <p className="truncate pl-8 text-[13px] font-medium tracking-wide md:text-sm">
          Free shipping on prepaid orders above ₹799
          <span className="hidden sm:inline"> · COD available</span>
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss announcement"
        className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white/80 transition-colors hover:text-white"
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
