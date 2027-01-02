import React, { useEffect, useState } from 'react';
import { Mail, Phone, Save, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/dash/PageHeader';
import { brandButton, fieldClass } from '@/components/dash/formStyles';
import { LANGUAGES, useAppText, useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/AuthContext';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { lang, setLang } = useI18n();
  const t = useAppText();
  const { toast } = useToast();
  const [preferredName, setPreferredName] = useState(user?.preferred_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferred_language || lang);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPreferredName(user?.preferred_name || '');
    setPhone(user?.phone || '');
    setPreferredLanguage(user?.preferred_language || lang);
  }, [lang, user]);

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await base44.auth.updateMe({
        preferred_name: preferredName.trim(),
        phone: phone.trim(),
        preferred_language: preferredLanguage,
      });
      await refreshUser();
      setLang(preferredLanguage);
      toast({ title: t('Profil mis à jour'), description: t('Vos préférences ont été enregistrées.') });
    } catch (error) {
      toast({ title: t('Enregistrement impossible'), description: error.message || t('Une erreur est survenue. Réessayez.'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title={t('Profil et paramètres')} subtitle={t('Gérez votre nom d’affichage, vos coordonnées et la langue de l’application.')} />

      <form onSubmit={save} className="max-w-3xl overflow-hidden rounded-xl border border-paper-line bg-paper-soft">
        <section className="border-b border-paper-line p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand-ink">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-heading text-[15px] font-semibold text-ink">{t('Informations personnelles')}</h2>
              <p className="mt-0.5 font-body text-[12px] text-ink-muted">{t('Ces informations servent à personnaliser votre espace.')}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block font-body text-[12px] font-medium text-ink-muted">{t('Nom d’affichage')}</span>
              <input value={preferredName} onChange={(event) => setPreferredName(event.target.value)} maxLength={80} autoComplete="name" placeholder={user?.full_name || t('Votre nom')} className={fieldClass} />
            </label>
            <label className="block">
              <span className="mb-1.5 block font-body text-[12px] font-medium text-ink-muted">{t('Téléphone')}</span>
              <span className="relative block">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                <input value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={32} autoComplete="tel" type="tel" placeholder={t('Facultatif')} className={`${fieldClass} pl-9`} />
              </span>
            </label>
            <div className="sm:col-span-2">
              <span className="mb-1.5 block font-body text-[12px] font-medium text-ink-muted">{t('Adresse e-mail')}</span>
              <div className="flex min-h-11 items-center gap-2 rounded-lg border border-paper-line bg-paper px-3 py-2 font-body text-[13px] text-ink-muted">
                <Mail className="h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{user?.email || '—'}</span>
                <span className="shrink-0 text-[10px]">{t('Géré par votre compte de connexion')}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="p-4 sm:p-6">
          <label className="block max-w-sm">
            <span className="mb-1.5 block font-body text-[12px] font-medium text-ink-muted">{t('Langue de l’application')}</span>
            <select value={preferredLanguage} onChange={(event) => setPreferredLanguage(event.target.value)} className={fieldClass}>
              {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code}>{language.name}</option>
              ))}
            </select>
          </label>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-paper-line pt-4">
            <p className="max-w-lg font-body text-[11px] leading-relaxed text-ink-muted">
              {t('L’e-mail et le mot de passe sont gérés par votre fournisseur de connexion. Pour le mot de passe, utilisez la récupération de compte.')}
              {' '}<Link to="/forgot-password" className="font-medium text-brand-ink underline-offset-4 hover:underline">{t('Récupérer le mot de passe')}</Link>
            </p>
            <button type="submit" disabled={saving} className={`${brandButton} shrink-0`}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              {saving ? t('Enregistrement…') : t('Enregistrer les modifications')}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
