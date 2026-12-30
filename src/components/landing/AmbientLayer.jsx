import React from 'react';

/* Décor du haut de page : aplats et filets, aucune trame carrelée. */
export default function AmbientLayer() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div className="absolute -right-48 -top-32 hidden h-[36rem] w-[36rem] rounded-full border-[3px] border-brand/20 md:block" />
      <div className="absolute right-20 top-24 hidden h-3 w-3 bg-brand md:block" />

      <div className="absolute left-6 top-0 hidden h-2 w-16 bg-brand lg:block" />
      <div className="absolute left-6 top-[42rem] hidden h-24 w-px bg-paper-line lg:block" />

      <div className="absolute inset-x-0 top-[52rem] hidden border-t border-paper-line/70 lg:block" />
    </div>
  );
}