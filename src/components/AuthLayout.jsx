import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import AuthStory from "@/components/auth/AuthStory";
import { AuthBanner } from "@/components/auth/AuthVisual";
import { useAppText } from '@/lib/i18n';

export default function AuthLayout({ variant = "signin", icon: Icon, title, subtitle, footer, children }) {
  const t = useAppText();
  const reduce = useReducedMotion();

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[0.88fr_1.12fr]">
      <AuthStory />

      <div className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-graphite font-heading text-[10px] font-bold text-ondark">
                SB
              </span>
              <span className="font-heading text-sm font-semibold tracking-tight text-ink">SmartBudget</span>
            </Link>
            <Link
              to="/"
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-transparent px-1 py-1 font-heading text-[10px] uppercase tracking-[0.22em] text-ink-faint transition-colors duration-300 hover:text-ink focus-visible:border-brand focus-visible:text-ink focus-visible:outline-none"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t("Retour à l'accueil")}
            </Link>
          </div>

          <AuthBanner />

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-[22px] border border-paper-line bg-paper-soft p-6 sm:p-8"
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-brand" />

            <div className="mb-6">
              {Icon && (
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-brand/25 bg-brand/10">
                  <Icon className="h-5 w-5 text-brand-deep" aria-hidden="true" />
                </span>
              )}
              <h1 className="font-heading text-[1.75rem] font-semibold tracking-tight text-ink">{title}</h1>
              {subtitle && <p className="mt-2 font-body text-[15px] text-ink-muted">{subtitle}</p>}
            </div>

            {children}
          </motion.div>

          {footer && <p className="mt-6 text-center font-body text-sm text-ink-muted">{footer}</p>}
        </div>
      </div>
    </div>
  );
}
