import React from 'react';

export default function DashFooter() {
  return (
    <footer className="mt-auto border-t border-paper-line px-4 py-4 sm:px-6 lg:px-8">
      <p className="flex items-center justify-center gap-2 font-body text-[11px] text-ink-faint">
        <span className="h-1 w-1 rounded-full bg-brand" aria-hidden="true" />
        SmartBudget · Vos finances, vos projets, notre priorité.
      </p>
    </footer>
  );
}