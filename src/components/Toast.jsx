/** Small status toast shown after add-to-bag, model save and demo actions. */
export default function Toast({ toast }) {
  if (!toast) return null
  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="anim-toast pointer-events-none fixed bottom-24 left-1/2 z-[90] w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-ink px-4 py-3 text-center text-sm font-medium text-white shadow-lg"
    >
      {toast.text}
    </div>
  )
}
