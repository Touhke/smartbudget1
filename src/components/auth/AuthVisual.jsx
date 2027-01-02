import React from 'react';
import { Image } from '@/components/ui/image';
import { useAppText } from '@/lib/i18n';

/* Visuel unique des pages d'authentification, affiché tel quel. */
export const AUTH_PHOTO =
  'https://media.base44.com/images/public/6adaaed749e3a0f505057e0b/2d69487e5_image.png';

export function AuthPhotoFrame({ className = '' }) {
  const t = useAppText();
  return (
    <div className={`overflow-hidden rounded-[24px] ${className}`}>
      <div className="aspect-[4/5] w-full">
        <Image
          src={AUTH_PHOTO}
          alt={t('Personne consultant son budget SmartBudget sur un téléphone')}
          fittingType="fill"
          className="h-full w-full"
        />
      </div>
    </div>
  );
}

/* Bandeau mobile uniquement : jamais en même temps que le panneau de gauche. */
export function AuthBanner() {
  return (
    <div aria-hidden="true" className="mb-6 overflow-hidden rounded-[20px] lg:hidden">
      <div className="h-40 w-full sm:h-48">
        <Image src={AUTH_PHOTO} alt="" fittingType="fill" className="h-full w-full" />
      </div>
    </div>
  );
}
