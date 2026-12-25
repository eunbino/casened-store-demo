// One hand-drawn SVG set for the whole store — no icon fonts, no external requests.

const PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.8" />
      <path d="m20 20-3.4-3.4" />
    </>
  ),
  bag: (
    <>
      <path d="M5.6 8h12.8l1 12.5H4.6L5.6 8Z" />
      <path d="M9 8V6.4a3 3 0 0 1 6 0V8" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.2" r="3.6" />
      <path d="M4.8 20.2a7.2 7.2 0 0 1 14.4 0" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.6 4.4 4.4L19 7.4" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  arrowLeft: <path d="M19 12H5m6-6-6 6 6 6" />,
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  truck: (
    <>
      <path d="M2.8 6.5h11v9.5h-11zM13.8 9.5h3.7l3 3v3.5h-6.7z" />
      <circle cx="7" cy="18" r="1.7" />
      <circle cx="17.3" cy="18" r="1.7" />
    </>
  ),
  cod: (
    <>
      <rect x="2.6" y="6.4" width="18.8" height="11.2" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6.2 12h.01M17.8 12h.01" />
    </>
  ),
  returns: (
    <>
      <path d="M4 9.2h11.4a4.4 4.4 0 0 1 0 8.8H7.5" />
      <path d="M7.8 5.2 4 9.2l3.8 4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.2 19 6v5c0 4.2-2.8 7.7-7 9.2-4.2-1.5-7-5-7-9.2V6l7-2.8Z" />
      <path d="m9 12 2.2 2.2 4-4.2" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.6" width="14" height="9.4" rx="2" />
      <path d="M8.2 10.6V7.8a3.8 3.8 0 0 1 7.6 0v2.8" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20.4 11.7a8.3 8.3 0 0 1-12.2 7.3L4 20.2l1.2-4A8.3 8.3 0 1 1 20.4 11.7Z" />
      <path d="M9.3 8.5c.3-.1.6 0 .8.4l.6 1.4c.1.3 0 .6-.2.8l-.5.5c.6 1.1 1.5 2 2.6 2.6l.5-.5c.2-.2.5-.3.8-.2l1.4.6c.4.2.5.5.4.8-.2.8-.9 1.4-1.8 1.4-3.3 0-7.5-4.2-7.5-7.5 0-.9.6-1.6 1.4-1.8Z" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7h15M9.2 7V4.8h5.6V7M6.4 7l.9 12.6h9.4L17.6 7M10 11v5M14 11v5" />
    </>
  ),
  sparkle: <path d="M12 3.4 13.8 9 19.4 10.8 13.8 12.6 12 18.2 10.2 12.6 4.6 10.8 10.2 9 12 3.4ZM18.6 15.8l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />,
  magnet: (
    <>
      <path d="M6 4.2v7.6a6 6 0 0 0 12 0V4.2h-4.2v7.6a1.8 1.8 0 0 1-3.6 0V4.2H6Z" />
      <path d="M6 8.2h4.2M13.8 8.2H18" />
    </>
  ),
  case: (
    <>
      <rect x="7" y="2.6" width="10" height="18.8" rx="2.4" />
      <rect x="9.4" y="4.8" width="4.2" height="4.4" rx="1.2" />
    </>
  ),
  screen: (
    <>
      <rect x="6.6" y="2.6" width="10.8" height="18.8" rx="2.4" />
      <path d="m10 12 1.8 1.8 3.4-3.6" />
    </>
  ),
  lens: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="15.4" cy="8.6" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  bundle: (
    <>
      <path d="M12 3.2 20 7.7v8.6L12 20.8 4 16.3V7.7L12 3.2Z" />
      <path d="m4 7.7 8 4.5 8-4.5M12 12.2v8.6" />
    </>
  ),
  filter: <path d="M4 6.5h16M7 12h10M10 17.5h4" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 11v5.4M12 7.6h.01" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.6 4.6v4.2h-4.2" />
    </>
  ),
}

export function Icon({ name, size = 22, className = '', strokeWidth = 1.7 }) {
  const path = PATHS[name]
  if (!path) return null
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {path}
    </svg>
  )
}

export function StarIcon({ size = 14, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 2.8l2.75 5.57 6.15.9-4.45 4.33 1.05 6.12L12 16.83l-5.5 2.89 1.05-6.12L3.1 9.27l6.15-.9L12 2.8z" />
    </svg>
  )
}
