'use client';

import React, { useState } from 'react';
import {
  MdCheckCircle,
  MdSend,
  MdMailOutline,
  MdContentCopy,
} from 'react-icons/md';
import { Button } from '@/shared/components/ui/Button';
import { useTranslations, useLocale } from 'next-intl';

export function ContactForm() {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      return;
    }
    setSubmitted(true);
  };

  const generateMailto = () => {
    const topicLabel = t(`pages.contact.form.${topic}`);
    const subject = encodeURIComponent(
      `[Technically Contact - ${topicLabel}] From ${name}`,
    );
    const body = encodeURIComponent(
      `${t('pages.contact.form.name')}: ${name}\n${t('pages.contact.form.email')}: ${email}\n${t('pages.contact.form.topic')}: ${topicLabel}\n\n${t('pages.contact.form.message')}:\n${message}`,
    );
    return `mailto:support@technically.com?subject=${subject}&body=${body}`;
  };

  if (submitted) {
    return (
      <div
        dir={dir}
        className="p-6 md:p-8 rounded-xl bg-card border border-border/60 text-center space-y-4"
      >
        <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mx-auto">
          <MdCheckCircle className="text-2xl" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">
          {t('pages.contact.form.prepared')}
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          {t('pages.contact.form.thanks')}{' '}
          <strong className="text-foreground">{name}</strong>.{' '}
          {t('pages.contact.form.dispatch')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a href={generateMailto()}>
            <Button
              className="cursor-pointer"
              leftIcon={<MdMailOutline className="text-base" />}
            >
              {t('pages.contact.form.openMail')}
            </Button>
          </a>
          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={() => {
              setSubmitted(false);
              setMessage('');
            }}
          >
            {t('pages.contact.form.another')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      dir={dir}
      onSubmit={handleSubmit}
      className="p-6 md:p-8 rounded-xl bg-card border border-border/60 space-y-4"
    >
      <h3 className="text-base sm:text-lg font-semibold text-foreground">
        {t('pages.contact.form.title')}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-xs font-medium text-foreground">
            {t('pages.contact.form.name')}{' '}
            <span className="text-primary">*</span>
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('pages.contact.form.namePlaceholder')}
            className="w-full bg-background border border-border/80 text-foreground text-xs sm:text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="text-xs font-medium text-foreground"
          >
            {t('pages.contact.form.email')}{' '}
            <span className="text-primary">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            className="w-full bg-background border border-border/80 text-foreground text-xs sm:text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="topic" className="text-xs font-medium text-foreground">
          {t('pages.contact.form.topic')}
        </label>
        <select
          id="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full bg-background border border-border/80 text-foreground text-xs sm:text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary transition-colors"
        >
          <option value="general">{t('pages.contact.form.general')}</option>
          <option value="operator">{t('pages.contact.form.operator')}</option>
          <option value="employer">{t('pages.contact.form.employer')}</option>
          <option value="billing">{t('pages.contact.form.billing')}</option>
          <option value="feedback">{t('pages.contact.form.feedback')}</option>
          <option value="complaints">
            {t('pages.contact.form.complaints')}
          </option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="message"
          className="text-xs font-medium text-foreground"
        >
          {t('pages.contact.form.message')}{' '}
          <span className="text-primary">*</span>
        </label>
        <textarea
          id="message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t('pages.contact.form.messagePlaceholder')}
          className="w-full bg-background border border-border/80 text-foreground text-xs sm:text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground resize-none"
        />
      </div>

      <Button
        type="submit"
        className="w-full cursor-pointer"
        rightIcon={<MdSend className="text-sm" />}
      >
        {t('pages.contact.form.submit')}
      </Button>
    </form>
  );
}

export function CopyEmailButton({ email }: { email: string }) {
  const t = useTranslations();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      return null;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground hover:text-primary transition-colors cursor-pointer"
      title={t('pages.contact.form.copyEmail')}
    >
      <MdContentCopy className="text-xs" />
      <span>
        {copied ? t('pages.contact.form.copied') : t('pages.contact.form.copy')}
      </span>
    </button>
  );
}
