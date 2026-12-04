"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, RotateCcw, Send } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";

interface ContactFormValues {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const INITIAL_VALUES: ContactFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim() || "44b5ebd0-0438-4344-a457-71bda26f43b9";

const CARD_SHELL =
  "relative overflow-hidden rounded-lg border border-dark-hairline bg-charcoal-2/95 p-6 shadow-xl sm:p-8";

const BURST_SPARKS = Array.from({ length: 10 }, (_, idx) => {
  const angle = (idx / 10) * Math.PI * 2;
  const dist = idx % 2 === 0 ? 34 : 24;
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    color: idx % 3 === 0 ? "#4EE3B5" : idx % 3 === 1 ? "#60A5FA" : "#FBBF24",
    size: idx % 2 === 0 ? 5 : 3.5,
  };
});

const INPUT_BASE =
  "contact-field w-full rounded-lg border bg-charcoal/90 px-3.5 py-2.5 text-sm text-chalk placeholder:text-chalk-muted/45 transition-colors focus:outline-none focus:ring-2";

function fieldBorderClass(hasError?: string) {
  return hasError
    ? "border-[#FF8A65] focus:border-[#FF8A65] focus:ring-[#FF8A65]/25"
    : "border-dark-hairline focus:border-cobalt focus:ring-cobalt/25";
}

function validateForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";
  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.subject.trim()) errors.subject = "Subject is required.";
  if (!values.message.trim()) errors.message = "Message is required.";
  return errors;
}

function TextField({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  placeholder,
  value,
  error,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  type?: "text" | "email";
  autoComplete?: string;
  placeholder: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-chalk-muted">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        placeholder={placeholder}
        className={`${INPUT_BASE} ${fieldBorderClass(error)}`}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-[#FF8A65]">
          {error}
        </p>
      )}
    </div>
  );
}

const fieldMotion = (index: number) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: "some" as const },
  transition: { duration: 0.38, delay: 0.03 * index, ease: EASE_OUT },
});

/**
 * Clean editorial dark contact form with staggered up/down scroll transitions,
 * client validation, live Web3Forms delivery, and email/clipboard fallbacks.
 */
export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [botcheck, setBotcheck] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedValues, setSubmittedValues] = useState<ContactFormValues | null>(null);

  const updateField = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validateForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const clean: ContactFormValues = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    };

    if (botcheck) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `[Portfolio] ${clean.subject}`,
          from_name: `${clean.firstName} ${clean.lastName}`,
          name: `${clean.firstName} ${clean.lastName}`,
          email: clean.email,
          replyto: clean.email,
          message: clean.message,
          botcheck: false,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !data?.success) {
        setSubmitError(
          data?.message || "Unable to send right now. Please try again in a moment."
        );
        return;
      }

      setSubmittedValues(clean);
      setValues(INITIAL_VALUES);
      trackEvent("contact_form_submit", { provider: "web3forms" });
    } catch {
      setSubmitError("Network error while sending. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitError(null);
    setSubmittedValues(null);
  };

  return (
    <AnimatePresence mode="wait">
      {submittedValues ? (
        <motion.div
          key="contact-sent"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className={`${CARD_SHELL} space-y-6`}
        >
          <div className="flex items-start gap-4">
            <div className="relative mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center">
              {/* Expanding emerald ping ring */}
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.5, opacity: 0.75 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#4EE3B5]"
              />

              {/* Radial celebration sparks */}
              {BURST_SPARKS.map((spark, idx) => (
                <motion.span
                  key={idx}
                  aria-hidden="true"
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                  animate={{
                    x: spark.x,
                    y: spark.y,
                    scale: [0, 1.2, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 0.75,
                    delay: 0.08 + idx * 0.015,
                    ease: EASE_OUT,
                  }}
                  style={{
                    width: spark.size,
                    height: spark.size,
                    backgroundColor: spark.color,
                  }}
                  className="pointer-events-none absolute rounded-full"
                />
              ))}

              {/* Spring checkmark badge */}
              <motion.span
                initial={{ scale: 0, rotate: -35 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 16, delay: 0.06 }}
                className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-jade text-chalk shadow-lg shadow-jade/30"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.42, delay: 0.22, ease: EASE_OUT }}
                  />
                </svg>
              </motion.span>
            </div>

            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.42, delay: 0.14, ease: EASE_OUT }}
            >
              <h3 className="font-display text-xl font-semibold text-chalk">
                Message delivered
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-chalk-muted">
                Thanks for reaching out — your message was sent directly to{" "}
                <span className="text-chalk">{PROFILE.email}</span>.
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.42, delay: 0.24, ease: EASE_OUT }}
            className="divide-y divide-dark-hairline rounded-lg border border-dark-hairline bg-charcoal/95 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <span className="font-mono uppercase tracking-wider text-chalk-muted/80">From</span>
              <span className="font-medium text-chalk">
                {submittedValues.firstName} {submittedValues.lastName} · {submittedValues.email}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <span className="font-mono uppercase tracking-wider text-chalk-muted/80">Subject</span>
              <span className="font-medium text-chalk">{submittedValues.subject}</span>
            </div>
            <div className="px-4 py-3.5 space-y-1.5">
              <span className="block font-mono uppercase tracking-wider text-chalk-muted/80">Message</span>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-chalk/95">
                {submittedValues.message}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.34, ease: EASE_OUT }}
            className="flex flex-wrap items-center pt-1"
          >
            <motion.button
              type="button"
              onClick={handleReset}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="group inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-2.5 text-sm font-semibold text-chalk shadow-md transition hover:bg-cobalt-deep cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-90" />
              <span>Send another</span>
            </motion.button>
          </motion.div>
        </motion.div>
      ) : (
        <motion.form
          key="contact-form"
          onSubmit={handleSubmit}
          noValidate
          aria-label="Contact message form"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12, scale: 0.985 }}
          viewport={{ once: false, amount: "some" }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className={`${CARD_SHELL} space-y-4`}
        >
      <input
        type="checkbox"
        name="botcheck"
        checked={Boolean(botcheck)}
        onChange={(e) => setBotcheck(e.target.checked ? "1" : "")}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
      />
      <motion.div
        {...fieldMotion(0)}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <TextField
          id="contact-first-name"
          name="firstName"
          label="First Name"
          autoComplete="given-name"
          placeholder="First name"
          value={values.firstName}
          error={errors.firstName}
          onChange={(val) => updateField("firstName", val)}
        />
        <TextField
          id="contact-last-name"
          name="lastName"
          label="Last Name"
          autoComplete="family-name"
          placeholder="Last name"
          value={values.lastName}
          error={errors.lastName}
          onChange={(val) => updateField("lastName", val)}
        />
      </motion.div>

      <motion.div {...fieldMotion(1)}>
        <TextField
          id="contact-email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={values.email}
          error={errors.email}
          onChange={(val) => updateField("email", val)}
        />
      </motion.div>

      <motion.div {...fieldMotion(2)}>
        <TextField
          id="contact-subject"
          name="subject"
          label="Subject"
          placeholder="Forward Deployed AI role or collaboration"
          value={values.subject}
          error={errors.subject}
          onChange={(val) => updateField("subject", val)}
        />
      </motion.div>

      <motion.div {...fieldMotion(3)}>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-medium text-chalk-muted"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          required
          value={values.message}
          onChange={(e) => updateField("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
          placeholder="Share details about the role, project scope, or timeline..."
          className={`${INPUT_BASE} resize-y min-h-[112px] ${fieldBorderClass(
            errors.message
          )}`}
        />
        {errors.message && (
          <p role="alert" className="mt-1.5 text-xs text-[#FF8A65]">
            {errors.message}
          </p>
        )}
      </motion.div>

      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-[#FF8A65]/50 bg-[#FF8A65]/10 px-3.5 py-2.5 text-xs text-[#FFAB91]"
        >
          {submitError}
        </div>
      )}

      <motion.div
        {...fieldMotion(4)}
        className="flex flex-wrap items-center justify-between gap-4 pt-2"
      >
        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-semibold text-chalk transition hover:bg-cobalt-deep disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{submitting ? "Sending message..." : "Send message"}</span>
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          )}
        </button>

        <span className="text-xs text-chalk-muted">
          Delivers directly to {PROFILE.email}
        </span>
      </motion.div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
