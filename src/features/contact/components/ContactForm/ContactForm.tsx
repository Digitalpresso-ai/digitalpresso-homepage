// src/features/contact/components/ContactForm/ContactForm.tsx
// Glass form on the contact hero (reference HTML ".ct-form"), posting to /api/contact.

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics/gtag';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { richTags } from '@/src/features/home/components/Landing/landingUtils';
import {
  contactFormSchema,
  type ContactFormData,
  InquiryType,
  SourceType,
} from '../../types/contact.types';
import styles from './ContactForm.module.css';

const INQUIRY_TYPE_OPTIONS: { value: InquiryType; labelKey: string }[] = [
  { value: InquiryType.INVESTMENT, labelKey: 'investment' },
  { value: InquiryType.SERVICE_INTRODUCE, labelKey: 'service' },
  { value: InquiryType.FUNCTION, labelKey: 'feature' },
  { value: InquiryType.SERVICE_ERROR, labelKey: 'error' },
  { value: InquiryType.ETC, labelKey: 'other' },
];

const SOURCE_TYPE_OPTIONS: { value: SourceType; labelKey: string }[] = [
  { value: SourceType.EXHIBITION, labelKey: 'exhibition' },
  { value: SourceType.SNS, labelKey: 'sns' },
  { value: SourceType.MARKETING, labelKey: 'marketing' },
  { value: SourceType.REFERRAL, labelKey: 'referral' },
  { value: SourceType.OTHER_CHANNEL, labelKey: 'other' },
];

function formatPhoneNumber(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
}

export function ContactForm({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const t = useTranslations('contact.form');
  const tp = useTranslations('contact.page');
  const [isDone, setIsDone] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    defaultValues: { phone: '', privacyConsent: false },
  });

  const errorText = (key: string | undefined) => (key ? t(`errors.${key}` as 'errors.nameRequired') : '');
  const fieldClass = (bad: boolean, extra = '') =>
    [styles.field, extra, bad ? styles.bad : ''].filter(Boolean).join(' ');

  const onSubmit = async (data: ContactFormData) => {
    setSubmitError(null);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      trackEvent('generate_lead', { form: 'contact' });
      setIsDone(true);
    } catch {
      setSubmitError(t('errorMessage'));
    }
  };

  const startOver = () => {
    reset();
    setSubmitError(null);
    setIsDone(false);
  };

  const phone = register('phone');

  return (
    <form
      className={`${styles.form}${className ? ` ${className}` : ''}`}
      style={style}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <h2 className={styles.title}>{tp.rich('formTitle', richTags())}</h2>

      <fieldset className={fieldClass(!!errors.inquiryType, styles.full)}>
        <legend>
          {t('inquiryType.label')}
          <i>*</i>
        </legend>
        <div className={styles.chips}>
          {INQUIRY_TYPE_OPTIONS.map(({ value, labelKey }) => (
            <label key={value} className={styles.chip}>
              <input type="radio" value={value} {...register('inquiryType')} />
              <span>{t(`inquiryType.options.${labelKey}`)}</span>
            </label>
          ))}
        </div>
        <p className={styles.error}>{errorText(errors.inquiryType?.message)}</p>
      </fieldset>

      <label className={fieldClass(!!errors.organization)}>
        <span>
          {t('organization.label')}
          <i>*</i>
        </span>
        <input placeholder={t('organization.placeholder')} aria-invalid={!!errors.organization} {...register('organization')} />
        <p className={styles.error}>{errorText(errors.organization?.message)}</p>
      </label>

      <label className={fieldClass(!!errors.name)}>
        <span>
          {t('name.label')}
          <i>*</i>
        </span>
        <input placeholder={t('name.placeholder')} aria-invalid={!!errors.name} {...register('name')} />
        <p className={styles.error}>{errorText(errors.name?.message)}</p>
      </label>

      <label className={fieldClass(!!errors.email)}>
        <span>
          {t('email.label')}
          <i>*</i>
        </span>
        <span className={styles.withIcon}>
          <Mail className={styles.inputIcon} strokeWidth={2} aria-hidden />
          <input type="email" placeholder={t('email.placeholder')} aria-invalid={!!errors.email} {...register('email')} />
        </span>
        <p className={styles.error}>{errorText(errors.email?.message)}</p>
      </label>

      <label className={styles.field}>
        <span>{t('phone.label')}</span>
        <input
          type="tel"
          placeholder={t('phone.placeholder')}
          {...phone}
          onChange={(e) => {
            e.target.value = formatPhoneNumber(e.target.value);
            void phone.onChange(e);
          }}
        />
      </label>

      <fieldset className={fieldClass(!!errors.source, styles.full)}>
        <legend>
          {t('source.label')}
          <i>*</i>
        </legend>
        <div className={styles.chips}>
          {SOURCE_TYPE_OPTIONS.map(({ value, labelKey }) => (
            <label key={value} className={styles.chip}>
              <input type="radio" value={value} {...register('source')} />
              <span>{t(`source.options.${labelKey}`)}</span>
            </label>
          ))}
        </div>
        <p className={styles.error}>{errorText(errors.source?.message)}</p>
      </fieldset>

      <label className={fieldClass(!!errors.message, styles.full)}>
        <span>
          {t('message.label')}
          <i>*</i>
        </span>
        <textarea rows={5} placeholder={t('message.placeholder')} aria-invalid={!!errors.message} {...register('message')} />
        <p className={styles.error}>{errorText(errors.message?.message)}</p>
      </label>

      <div className={fieldClass(!!errors.privacyConsent, `${styles.full} ${styles.agree}`)}>
        <label>
          <input type="checkbox" {...register('privacyConsent')} />
          <span className={styles.box} aria-hidden="true" />
          {t('privacy.label')}
          <i>*</i>
        </label>
        <Link href="/privacy-policy" target="_blank" rel="noopener" aria-label={tp('privacyMoreAria')}>
          {tp('privacyMore')}
        </Link>
        <p className={styles.error}>{errorText(errors.privacyConsent?.message)}</p>
      </div>

      <div className={`${styles.full} ${styles.submit}`}>
        {submitError && (
          <p className={styles.submitError} role="alert">
            {submitError}
          </p>
        )}
        <button className={`${shared.btn} ${shared.btnPrimary}`} type="submit" disabled={isSubmitting}>
          {isSubmitting ? tp('submitting') : t('submit')}
          <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
        </button>
      </div>

      {isDone && (
        <div className={styles.done} role="status">
          <span className={styles.doneIcon}>
            <Check strokeWidth={2.4} aria-hidden />
          </span>
          <h3>{tp('doneTitle')}</h3>
          <p>{tp('doneDesc')}</p>
          <button type="button" className={`${shared.btn} ${shared.btnGhost}`} onClick={startOver}>
            {tp('again')}
          </button>
        </div>
      )}
    </form>
  );
}
