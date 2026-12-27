"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { DEFAULT_LANG, LOCALE, type Lang } from "@/lib/i18n";
import type { Certificate } from "@/lib/schema";
import { useT, useLang } from "./I18n";

export function monthYear(issued: string, lang: Lang = DEFAULT_LANG): string {
  const [y, m] = issued.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(LOCALE[lang].date, { month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * Native modal <dialog>: focus is trapped, Esc closes it and focus returns to the button that
 * opened it. Clicking the backdrop (the dialog element itself, since it has no padding) closes it too.
 * It is only mounted while open, so the page markup carries one image per certificate.
 */
function CertificateDialog({ cert, onClose }: { cert: Certificate; onClose: () => void }) {
  const t = useT().certificate;
  const lang = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[92vh] w-[min(92vw,60rem)] overflow-auto rounded-2xl border border-border bg-surface p-0 text-text shadow-card backdrop:bg-black/60"
    >
      <div className="grid md:grid-cols-[3fr_2fr]">
        <div className="relative aspect-[1280/905] border-b border-border bg-white md:border-b-0 md:border-r">
          <Image
            src={cert.image}
            alt={cert.title}
            fill
            sizes="(min-width: 768px) 576px, 92vw"
            className="object-contain"
          />
        </div>
        <div className="flex flex-col p-5 sm:p-6">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-accent-text">{t.one}</p>
          <h3 id={titleId} className="mt-2 text-xl font-semibold leading-snug tracking-[-0.01em]">
            {cert.title}
          </h3>
          <p className="mt-1 text-[15px] text-muted">
            {cert.issuer} · {monthYear(cert.issued, lang)}
          </p>
          {cert.description && <p className="mt-4 leading-relaxed">{cert.description}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 md:mt-auto md:pt-6">
            {cert.pdf && (
              <a
                href={cert.pdf}
                download
                className="inline-flex min-h-11 items-center font-mono text-[12px] uppercase tracking-[0.08em] text-accent-text underline-offset-4 hover:underline"
              >
                {t.download}
              </a>
            )}
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="ml-auto inline-flex min-h-11 items-center rounded-lg border border-border bg-bg px-4 font-mono text-[12px] uppercase tracking-[0.08em] text-text hover:border-accent-text/40"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** One certificate card. With a description, the card opens a details dialog on click. */
export function CertificateCard({ cert }: { cert: Certificate }) {
  const t = useT().certificate;
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const hasDetails = Boolean(cert.description);
  return (
    <li
      data-certificate
      className="reveal card-lift flex w-[calc((100%-0.75rem)/2)] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card hover:border-accent-text/40 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
    >
      <div className="relative aspect-[1280/905] border-b border-border bg-white">
        <Image
          src={cert.image}
          alt={cert.title}
          fill
          sizes="(min-width: 1024px) 352px, 50vw"
          className="object-contain"
        />
        {hasDetails && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setOpen(true)}
            className="absolute inset-0 cursor-zoom-in"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <h3 className="text-[14px] font-semibold leading-snug sm:text-base">{cert.title}</h3>
        <p className="mt-1 text-[13px] text-muted sm:text-[15px]">
          {cert.issuer} · {monthYear(cert.issued, lang)}
        </p>
        {(hasDetails || cert.pdf) && (
          <div className="mt-auto flex flex-wrap items-center gap-x-5 pt-2">
            {hasDetails && (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
                className="inline-flex min-h-11 items-center font-mono text-[12px] uppercase tracking-[0.08em] text-accent-text underline-offset-4 hover:underline"
              >
                {t.details}<span className="sr-only"> {t.forTitle} {cert.title}</span>
              </button>
            )}
            {cert.pdf && (
              <a
                href={cert.pdf}
                download
                className="inline-flex min-h-11 items-center font-mono text-[12px] uppercase tracking-[0.08em] text-accent-text underline-offset-4 hover:underline"
              >
                {t.download}
              </a>
            )}
          </div>
        )}
      </div>
      {open && <CertificateDialog cert={cert} onClose={() => setOpen(false)} />}
    </li>
  );
}
