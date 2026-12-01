import { useState, type FormEvent } from 'react';
import StatusDot from '../common/StatusDot';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import contactData from '../../data/contact.json';
import profileData from '../../data/profile.json';
import socialLinksData from '../../data/socialLinks.json';
import {
  formatInquiryClipboardText,
  isConfiguredUrl,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../../utils/portfolioLogic';
import Button from '../common/Button';
import { Reveal } from '../common/MotionPrimitives';
import WhatsAppChat from './WhatsAppChat';

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function Contact() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [preparedInquiry, setPreparedInquiry] =
    useState<ContactFormValues | null>(null);
  const [copied, setCopied] = useState(false);

  const githubLink = socialLinksData.links.find((l) => l.id === 'github');
  const linkedinLink = socialLinksData.links.find((l) => l.id === 'linkedin');

  const handleFieldChange = (
    field: keyof ContactFormValues,
    value: string,
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContactForm(values);

    if (!validation.isValid) {
      setErrors(validation.errors);
      setPreparedInquiry(null);
      return;
    }

    setErrors({});
    setPreparedInquiry(validation.sanitized);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    if (!preparedInquiry) return;
    const text = formatInquiryClipboardText(preparedInquiry, profileData.name);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setPreparedInquiry(null);
    setCopied(false);
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-28 border-t border-white/8"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="rounded-3xl border border-[#C8FF24]/20 contact-cta-canvas p-5 sm:p-10 lg:p-12">
            {/* Top Editorial CTA + Direct Contact Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end pb-8 sm:pb-10 border-b border-white/10">
              <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-2.5 text-sm text-[#D4D7D0] mb-4">
                    <StatusDot />
                    <span>{contactData.kicker}</span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-semibold tracking-[-0.03em] leading-[1.06] text-white">
                    {contactData.headlineLineOne}{' '}
                    <span className="text-[#C8FF24]">
                      {contactData.headlineHighlight}
                    </span>{' '}
                    {contactData.headlineLineTwoSuffix}
                  </h2>

                  <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#BCC4B2] max-w-2xl">
                    {contactData.description}
                  </p>
              </div>

              {/* Direct Contact Details */}
              <div className="lg:col-span-5 flex flex-col gap-4 lg:items-end">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 w-full lg:max-w-[385px]">
                  <div className="flex items-center gap-3.5 text-sm">
                    <span className="w-10 h-10 rounded-lg border border-white/12 bg-black/40 text-[#C8FF24] flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs text-[#9BA096]">Email</p>
                      <a
                        href={`mailto:${contactData.email}`}
                        className="font-medium text-white hover:text-[#C8FF24] transition-colors"
                      >
                        {contactData.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 text-sm">
                    <span className="w-10 h-10 rounded-lg border border-white/12 bg-black/40 text-[#C8FF24] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs text-[#9BA096]">Location</p>
                      <p className="font-medium text-white">
                        {contactData.location}
                      </p>
                    </div>
                  </div>

                </div>

                <div className="flex flex-wrap items-center gap-3 w-full lg:max-w-[385px] pt-1">
                    {githubLink && (
                      <a
                        href={
                          isConfiguredUrl(githubLink.url)
                            ? githubLink.url
                            : '#contact-form'
                        }
                        target={
                          isConfiguredUrl(githubLink.url) ? '_blank' : undefined
                        }
                        rel={
                          isConfiguredUrl(githubLink.url)
                            ? 'noreferrer'
                            : undefined
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md border border-white/15 bg-black/35 text-xs font-medium text-white hover:border-[#C8FF24] hover:text-[#C8FF24] transition-colors"
                      >
                        <Github className="w-4 h-4" aria-hidden="true" />
                        <span>
                          GitHub
                          {!isConfiguredUrl(githubLink.url) ? ' (TODO)' : ''}
                        </span>
                      </a>
                    )}

                    {linkedinLink && (
                      <a
                        href={
                          isConfiguredUrl(linkedinLink.url)
                            ? linkedinLink.url
                            : '#contact-form'
                        }
                        target={
                          isConfiguredUrl(linkedinLink.url)
                            ? '_blank'
                            : undefined
                        }
                        rel={
                          isConfiguredUrl(linkedinLink.url)
                            ? 'noreferrer'
                            : undefined
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md border border-white/15 bg-black/35 text-xs font-medium text-white hover:border-[#C8FF24] hover:text-[#C8FF24] transition-colors"
                      >
                        <Linkedin className="w-4 h-4" aria-hidden="true" />
                        <span>
                          LinkedIn
                          {!isConfiguredUrl(linkedinLink.url) ? ' (TODO)' : ''}
                        </span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

            {/* Dual Interactive Channels: Send Email UI + WhatsApp Mobile Chat UI */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-8 sm:pt-10">
              {/* Left Validated Contact Email Form */}
              <div
                id="contact-form"
                className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#0a0c09]/92 p-6 sm:p-8"
              >
                <div className="flex items-center gap-2.5 pb-5 mb-6 border-b border-white/8">
                  <span className="w-8 h-8 rounded-lg bg-[#C8FF24]/12 border border-[#C8FF24]/25 text-[#C8FF24] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-white leading-tight">
                      Send an Email
                    </h3>
                    <p className="text-xs text-[#8A8F85]">
                      Structured project brief or role inquiry
                    </p>
                  </div>
                </div>

                {preparedInquiry ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="space-y-6"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#C8FF24] text-[#050505] flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-semibold text-white">
                          Message Validated — Ready for Delivery Setup
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#A6ABA1]">
                          No email backend is connected yet, so this message has
                          not been transmitted automatically. Copy the formatted
                          summary below to send directly once an email service
                          or address is configured.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#111310] p-4 sm:p-5 space-y-2 text-xs sm:text-sm font-mono text-[#D4D7D0]">
                      <p>
                        <span className="text-[#8A8F85]">From: </span>
                        {preparedInquiry.name} &lt;{preparedInquiry.email}&gt;
                      </p>
                      <p>
                        <span className="text-[#8A8F85]">Subject: </span>
                        {preparedInquiry.subject}
                      </p>
                      <p className="pt-2 border-t border-white/8 whitespace-pre-wrap font-sans text-[#E4E7E0]">
                        {preparedInquiry.message}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        onClick={handleCopySummary}
                        icon={
                          copied ? (
                            <Check className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Copy className="w-4 h-4" aria-hidden="true" />
                          )
                        }
                      >
                        {copied ? 'Copied Summary' : 'Copy Message Summary'}
                      </Button>

                      <Button
                        type="button"
                        variant="subtle"
                        size="md"
                        onClick={handleReset}
                        icon={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
                      >
                        Write Another Message
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-[#D4D7D0] mb-2"
                        >
                          {contactData.formLabels.name}
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          value={values.name}
                          onChange={(e) =>
                            handleFieldChange('name', e.target.value)
                          }
                          placeholder={contactData.formLabels.namePlaceholder}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={
                            errors.name ? 'contact-name-error' : undefined
                          }
                          className={`w-full rounded-lg bg-[#121510] border px-4 py-3 text-sm text-white placeholder:text-[#666C61] focus:outline-none focus:border-[#C8FF24] transition-colors ${
                            errors.name
                              ? 'border-red-400/80'
                              : 'border-white/12'
                          }`}
                        />
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-[#D4D7D0] mb-2"
                        >
                          {contactData.formLabels.email}
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          value={values.email}
                          onChange={(e) =>
                            handleFieldChange('email', e.target.value)
                          }
                          placeholder={contactData.formLabels.emailPlaceholder}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? 'contact-email-error' : undefined
                          }
                          className={`w-full rounded-lg bg-[#121510] border px-4 py-3 text-sm text-white placeholder:text-[#666C61] focus:outline-none focus:border-[#C8FF24] transition-colors ${
                            errors.email
                              ? 'border-red-400/80'
                              : 'border-white/12'
                          }`}
                        />
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-medium text-[#D4D7D0] mb-2"
                      >
                        {contactData.formLabels.subject}
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        value={values.subject}
                        onChange={(e) =>
                          handleFieldChange('subject', e.target.value)
                        }
                        placeholder={contactData.formLabels.subjectPlaceholder}
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={
                          errors.subject ? 'contact-subject-error' : undefined
                        }
                        className={`w-full rounded-lg bg-[#121510] border px-4 py-3 text-sm text-white placeholder:text-[#666C61] focus:outline-none focus:border-[#C8FF24] transition-colors ${
                          errors.subject
                            ? 'border-red-400/80'
                            : 'border-white/12'
                        }`}
                      />
                      {errors.subject && (
                        <p
                          id="contact-subject-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.subject}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-[#D4D7D0] mb-2"
                      >
                        {contactData.formLabels.message}
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        value={values.message}
                        onChange={(e) =>
                          handleFieldChange('message', e.target.value)
                        }
                        placeholder={contactData.formLabels.messagePlaceholder}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                          errors.message ? 'contact-message-error' : undefined
                        }
                        className={`w-full rounded-lg bg-[#121510] border px-4 py-3 text-sm text-white placeholder:text-[#666C61] focus:outline-none focus:border-[#C8FF24] transition-colors resize-y ${
                          errors.message
                            ? 'border-red-400/80'
                            : 'border-white/12'
                        }`}
                      />
                      {errors.message && (
                        <p
                          id="contact-message-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <Button type="submit" variant="primary" size="lg" showArrow>
                        {contactData.formLabels.submitButton}
                      </Button>
                      <p className="text-xs leading-relaxed text-[#8A8F85] max-w-xs">
                        {contactData.deliveryNotice}
                      </p>
                    </div>
                  </form>
                )}
              </div>

              {/* Right Interactive WhatsApp Mobile Chat Clone */}
              <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
                <WhatsAppChat />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
