import { Icon } from './icons'

const SHOP_LINKS = [
  { label: 'Cases', category: 'cases' },
  { label: 'Screen protectors', category: 'screen-protectors' },
  { label: 'Camera lens protectors', category: 'camera-lens-protectors' },
  { label: 'MagSafe', category: 'magsafe' },
  { label: 'Bundles', category: 'bundles' },
  { label: 'New arrivals', category: 'new' },
]

const SUPPORT_LINKS = ['Track order', 'Returns & exchange', 'Warranty', 'Shipping policy', 'FAQs', 'Contact us']
const COMPANY_LINKS = ['About CASENED', 'Quality promise', 'Blog & guides']
const POLICY_LINKS = ['Privacy policy', 'Terms of service', 'Refund policy', 'Cancellation policy']

const WHATSAPP_HREF =
  'https://wa.me/919000000000?text=Hi%20CASENED%2C%20I%20need%20help%20picking%20a%20case%20for%20my%20phone'

function FooterLink({ children, onClick }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-[44px] items-center text-left text-[15px] text-white/75 transition-colors hover:text-white hover:underline"
      >
        {children}
      </button>
    </li>
  )
}

/**
 * Footer: four link columns (Shop, Support, Company, Policies), WhatsApp
 * contact, payment badges and the seller / grievance details block.
 */
export default function Footer({ onSelectCategory, onInfo }) {
  return (
    <footer id="footer" className="mt-14 scroll-mt-28 bg-ink text-white md:mt-20 md:scroll-mt-32">
      <div className="wrap py-10 md:py-14">
        <div className="grid gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <p className="text-[22px] font-bold leading-none tracking-[0.16em]">CASENED</p>
            <p className="mt-3 max-w-xs text-base text-white/75">
              Phone cases, screen protectors and MagSafe essentials, made for your exact phone. Direct to your door,
              across India.
            </p>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              id="whatsapp-link"
              className="btn mt-5 bg-[#1f8f4e] text-white hover:bg-[#197a42]"
            >
              <Icon name="whatsapp" size={20} />
              WhatsApp us
            </a>
            <p className="mt-2 text-sm text-white/60">Mon–Sat, 9:00 am – 6:00 pm IST</p>
          </div>

          <nav aria-label="Shop" className="md:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-white/60">Shop</h2>
            <ul className="mt-1.5">
              {SHOP_LINKS.map((link) => (
                <FooterLink key={link.category} onClick={() => onSelectCategory(link.category)}>
                  {link.label}
                </FooterLink>
              ))}
            </ul>
          </nav>

          <nav aria-label="Support" className="md:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-white/60">Support</h2>
            <ul className="mt-1.5">
              {SUPPORT_LINKS.map((label) => (
                <FooterLink key={label} onClick={() => onInfo(label)}>
                  {label}
                </FooterLink>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="md:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-white/60">Company</h2>
            <ul className="mt-1.5">
              {COMPANY_LINKS.map((label) => (
                <FooterLink key={label} onClick={() => onInfo(label)}>
                  {label}
                </FooterLink>
              ))}
            </ul>
          </nav>

          <nav aria-label="Policies" className="md:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-white/60">Policies</h2>
            <ul className="mt-1.5">
              {POLICY_LINKS.map((label) => (
                <FooterLink key={label} onClick={() => onInfo(label)}>
                  {label}
                </FooterLink>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-8 grid gap-4 border-t border-white/15 pt-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-white/60">Seller & grievance details</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              CASENED Retail (concept store) · Grievance Officer: care@casened.com · Working hours Mon–Sat, 9:00 am – 6:00
              pm IST · Country of origin: India · MRP and GST invoice included with every order. Seller details shown here
              are placeholders for this concept demo.
            </p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-white/60">Payments accepted</h2>
            <ul className="mt-2 flex flex-wrap gap-2 md:justify-end" aria-label="Payment methods">
              {['UPI', 'Visa', 'Mastercard', 'RuPay', 'Netbanking', 'COD'].map((label) => (
                <li key={label} className="rounded-md border border-white/20 px-2.5 py-1 text-xs font-semibold text-white/80">
                  {label}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-white/60">Secure payments · 7-day returns · 6-month warranty</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-5 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
          <p>© 2026 CASENED (concept demo). All rights reserved.</p>
          <p id="demo-footer-note" className="font-semibold text-white">
            Concept Demo · Built for Showcase
          </p>
        </div>
      </div>
    </footer>
  )
}
