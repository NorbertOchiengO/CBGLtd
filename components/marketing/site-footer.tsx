import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

const footerLinks = [
  { label: 'Products', href: '/products' },
  { label: 'About CBG', href: '/#about' },
  { label: 'Contact', href: '/contact' },
]

export function SiteFooter() {
  return (
    <footer className="bg-[#171817] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_0.7fr_1fr] lg:px-12 lg:py-16">
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label="Back to top">
            <span aria-hidden="true" className="h-9 w-1 bg-primary" />
            <span className="flex flex-col leading-none">
              <span className="text-base font-semibold tracking-[0.13em]">CBG</span>
              <span className="mt-1 text-[0.58rem] font-medium tracking-[0.2em] text-white/55">
                INDUSTRIES LTD
              </span>
            </span>
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-6 text-white/60">
            A distributor and wholesaler of industrial and commercial materials. Product and company details are being prepared for confirmation.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Explore</h2>
          <ul className="mt-5 flex flex-col gap-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-white/75 transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div id="contact" className="scroll-mt-24">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Contact</h2>
          <p className="mt-5 text-sm leading-6 text-white/75">
            Direct telephone, email, and WhatsApp details are pending CBG confirmation. Product enquiries can be submitted through the quote form.
          </p>
          <Link href="/contact" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-white hover:text-white/75">
            Send an enquiry
            <ArrowUpRight aria-hidden="true" size={14} />
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <p>© {new Date().getFullYear()} CBG Industries Ltd. All rights reserved.</p>
          <p>Corporate catalogue · Enquiries only · No online checkout</p>
        </div>
      </div>
    </footer>
  )
}
