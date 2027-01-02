import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/AuthContext';
import LanguageSwitch from './LanguageSwitch';
import BrandButton from './BrandButton';
import { EASE_OUT } from './motionPresets';

export default function LandingNav() {
  const reduce = useReducedMotion();
  const { t } = useI18n();
  const { isAuthenticated, authChecked } = useAuth();
  const showAppPages = authChecked && isAuthenticated;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);
  const appPages = [
    { to: '/transactions', label: t.nav.transactions },
    { to: '/budgets', label: t.nav.budgets },
    { to: '/objectifs', label: t.nav.goals },
    { to: '/categories', label: t.nav.categories },
    { to: '/rapports', label: t.nav.reports },
    { to: '/conseils', label: t.nav.tips },
    { to: '/assistant', label: t.nav.assistant },
    { to: '/profile', label: t.nav.profile },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled || open
          ? 'border-b border-paper-line bg-paper/85 backdrop-blur-xl'
          : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <motion.span
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand font-heading text-[11px] font-bold text-graphite"
            whileHover={reduce ? {} : { rotate: -8, scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          >
            SB
          </motion.span>
          <span className="font-heading text-[15px] font-semibold tracking-tight text-ink">SmartBudget</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {t.nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative font-heading text-[12px] uppercase tracking-[0.16em] text-ink-muted transition-colors duration-300 hover:text-ink"
            >
              {link.label}
              <span className="absolute -bottom-1.5 left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-brand transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitch className="hidden sm:flex" />
          {showAppPages ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={pagesOpen}
                onClick={() => setPagesOpen((value) => !value)}
                className="rounded-full border border-paper-line px-4 py-2 font-heading text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-brand/50"
              >
                {t.nav.pages}
              </button>
              {pagesOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 min-w-52 rounded-xl border border-paper-line bg-paper p-1.5 shadow-xl">
                  {appPages.map((page) => (
                    <Link
                      key={page.to}
                      to={page.to}
                      onClick={() => setPagesOpen(false)}
                      className="block rounded-lg px-3 py-2.5 font-body text-sm text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink"
                    >
                      {page.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <a
                href="/login?returnTo=/dashboard"
                className="inline-flex rounded-full px-3 py-2 font-heading text-[12px] uppercase tracking-[0.14em] text-ink-muted transition-colors duration-300 hover:text-ink"
              >
                {t.nav.signIn}
              </a>
              <BrandButton href="/register?returnTo=/dashboard" size="sm" className="hidden md:inline-flex">
                {t.nav.signUp}
              </BrandButton>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-paper-line text-ink-muted transition-colors duration-300 hover:border-graphite/25 hover:text-ink md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: EASE_OUT }}
            className="overflow-hidden border-t border-paper-line bg-paper md:hidden"
          >
            <div className="px-6 py-4">
              <div className="space-y-0.5">
                {t.nav.links.map((link, index) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28, delay: index * 0.04, ease: EASE_OUT }}
                    className="block py-2.5 font-heading text-base uppercase tracking-[0.14em] text-ink-muted transition-colors duration-300 hover:text-ink"
                  >
                    {link.label}
                  </motion.a>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-paper-line pt-4">
                <LanguageSwitch />
                <span className="font-body text-[10px] uppercase tracking-[0.2em] text-ink-faint">SmartBudget</span>
              </div>

              {showAppPages ? (
                <div className="mt-3 grid grid-cols-2 gap-x-3">
                  {appPages.map((page) => (
                    <Link
                      key={page.to}
                      to={page.to}
                      onClick={() => setOpen(false)}
                      className="border-b border-paper-line py-3 font-heading text-xs uppercase tracking-[0.1em] text-ink-muted hover:text-ink"
                    >
                      {page.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <BrandButton href="/login?returnTo=/dashboard" variant="ghost" size="md">
                    {t.nav.signIn}
                  </BrandButton>
                  <BrandButton href="/register?returnTo=/dashboard" size="md">
                    {t.nav.signUp}
                  </BrandButton>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
