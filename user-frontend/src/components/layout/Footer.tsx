import Link from "next/link";
import { FOOTER } from "@/lib/nav";
import { CambodiaFlag } from "./CambodiaFlag";
import { PaymentLogos } from "@/components/payments/PaymentLogos";

function LinkList({ items }: { items: { label: string; href: string }[] }) {
  return (
    <ul className="space-y-2 text-[13px] leading-5 text-neutral-300">
      {items.map((l) => (
        <li key={l.label}>
          <Link href={l.href} className="hover:text-white hover:underline">
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function SocialIcon({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Link href="/" aria-label={label} className="text-white hover:opacity-80">
      {children}
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="bg-[#181818] text-white" role="contentinfo">
      <nav className="mx-auto max-w-[1440px] px-4 pb-10 pt-12 md:px-16 lg:px-24">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_0.7fr]">
          <div>
            <p className="mb-5 text-[13px] font-bold uppercase tracking-wide">Support</p>
            <div className="grid grid-cols-2 gap-x-10">
              <LinkList items={FOOTER.supportLeft} />
              <LinkList items={FOOTER.supportRight} />
            </div>
          </div>
          <div>
            <p className="mb-5 text-[13px] font-bold uppercase tracking-wide">About</p>
            <LinkList items={FOOTER.about} />
          </div>
          <div>
            <p className="mb-5 text-[13px] font-bold uppercase tracking-wide">Stay up to date</p>
            <Link href="/register" className="text-[13px] text-neutral-300 hover:text-white hover:underline">
              Sign up for email
            </Link>
            <p className="mb-5 mt-8 text-[13px] font-bold uppercase tracking-wide">Explore</p>
            <Link
              href="/"
              className="inline-flex h-14 min-w-[5.5rem] flex-col items-center justify-center border border-white/70 px-2 text-[11px] font-extrabold leading-tight tracking-[0.12em]"
              aria-label="VANNA app"
            >
              <span>VANNA</span>
              <span className="mt-0.5 tracking-[0.18em]">APP</span>
            </Link>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-[1440px] px-4 md:px-16 lg:px-24">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/20 py-5 md:flex-row">
          <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">We accept</p>
          <PaymentLogos variant="dark" />
        </div>
        <div className="flex flex-col items-center gap-6 border-t border-white/20 py-6 md:grid md:grid-cols-3 md:items-center">
          <div className="flex items-center gap-5 text-white md:justify-start">
            <SocialIcon label="YouTube">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <path d="M23 12.2s0-3.3-.4-4.8c-.2-.9-.9-1.6-1.8-1.8C19 5.2 12 5.2 12 5.2s-7 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 8.9 1 12.2 1 12.2s0 3.3.4 4.8c.2.9.9 1.6 1.8 1.8 1.8.4 8.8.4 8.8.4s7 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.5.4-4.8.4-4.8zM9.8 15.5V8.9l6.2 3.3-6.2 3.3z" />
              </svg>
            </SocialIcon>
            <SocialIcon label="X">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M18.2 3H21l-6.5 7.4L22 21h-6.2l-4.9-6.4L5.4 21H2.6l7-8L2 3h6.3l4.4 5.8L18.2 3zm-1.1 16.2h1.7L7 4.7H5.2l11.9 14.5z" />
              </svg>
            </SocialIcon>
            <SocialIcon label="Pinterest">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <path d="M12 2C6.5 2 2 6.4 2 11.9c0 4.1 2.5 7.6 6.1 9-.1-.7-.2-1.9 0-2.7.2-.7 1.3-5.4 1.3-5.4s-.3-.7-.3-1.6c0-1.5.9-2.6 2-2.6.9 0 1.4.7 1.4 1.5 0 .9-.6 2.3-.9 3.6-.3 1.1.5 1.9 1.6 1.9 1.9 0 3.2-2.4 3.2-5.3 0-2.2-1.5-3.8-4.2-3.8-3.1 0-5 2.3-5 4.8 0 .9.3 1.8.7 2.4.1.1.1.2.1.3l-.3 1.1c0 .2-.2.2-.4.1-1.4-.6-2-2.1-2-3.8 0-2.8 2.4-6.2 7.1-6.2 3.8 0 6.3 2.7 6.3 5.7 0 3.9-2.2 6.8-5.4 6.8-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.8 2-1.2 2.7 1 .3 2.1.5 3.2.5 5.5 0 10-4.5 10-9.9C22 6.4 17.5 2 12 2z" />
              </svg>
            </SocialIcon>
            <SocialIcon label="Instagram">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
              </svg>
            </SocialIcon>
            <SocialIcon label="Facebook">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" />
              </svg>
            </SocialIcon>
          </div>

          <button
            type="button"
            className="mx-auto inline-flex items-center gap-2 border border-white/70 px-4 py-2 text-[13px] font-bold uppercase tracking-wide"
            aria-label="Cambodia"
          >
            <CambodiaFlag className="h-[14px] w-[21px] shrink-0" />
            KH Cambodia
          </button>

          <p className="text-right text-[10px] uppercase leading-4 tracking-wide text-neutral-400 md:justify-self-end">
            © {new Date().getFullYear()} VANNA Cambodia, Inc.
            <br />
            Imprint and legal data
          </p>
        </div>
      </div>
    </footer>
  );
}
