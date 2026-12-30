import React from 'react';
import { Link } from 'react-router-dom';
import { AuthPhotoFrame } from './AuthVisual';

/* Panneau visuel de gauche : une composition graphique autour de l'image unique. */
export default function AuthStory() {
  return (
    <aside className="relative hidden overflow-hidden bg-graphite lg:flex lg:flex-col lg:items-center lg:justify-center lg:p-14 xl:p-16">
      <Link
        to="/"
        className="absolute left-8 top-8 inline-flex items-center gap-2.5 rounded-full bg-white/5 py-2 pl-2.5 pr-4 transition-colors duration-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded bg-brand font-heading text-[9px] font-bold text-graphite">
          SB
        </span>
        <span className="font-heading text-[13px] font-semibold tracking-tight text-ondark">SmartBudget</span>
      </Link>

      <div className="relative w-full max-w-[21rem] xl:max-w-[24rem]">
        <span
          aria-hidden="true"
          className="absolute -right-5 -top-5 h-24 w-24 rounded-tr-[26px] border-r-2 border-t-2 border-brand/70"
        />
        <AuthPhotoFrame className="relative" />
        <span aria-hidden="true" className="absolute -bottom-6 -left-6 h-12 w-12 bg-brand" />
        <span aria-hidden="true" className="absolute -bottom-6 left-9 h-12 w-px bg-white/20" />
      </div>

      <div aria-hidden="true" className="absolute inset-x-8 bottom-8 hidden items-center gap-3 xl:flex">
        <span className="h-px flex-1 bg-white/10" />
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
        <span className="h-px w-10 bg-white/10" />
      </div>
    </aside>
  );
}