"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { DEFAULT_LANG, type Lang } from "@/lib/i18n";
import type { Certificate } from "@/lib/schema";
import { monthYear } from "./CertificateCard";
import { useLang, useT } from "./I18n";

/** "Maret – Mei 2026" within one year, "Desember 2025 – Maret 2026" across years. */
export function issuedRange(certs: Certificate[], lang: Lang = DEFAULT_LANG): string {
  const sorted = certs.map((c) => c.issued).sort();
  const first = monthYear(sorted[0], lang);
  const last = monthYear(sorted[sorted.length - 1], lang);
  if (first === last) return last;
  if (sorted[0].slice(0, 4) === sorted[sorted.length - 1].slice(0, 4)) return `${first.split(" ")[0]} – ${last}`;
  return `${first} – ${last}`;
}

/** Same modal pattern as a single certificate: native <dialog>, Esc and backdrop close it, focus returns. */
function GroupDialog({ name, certs, onClose }: { name: string; certs: Certificate[]; onClose: () => void }) {
  const t = useT().certificate;
  const lang = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [index, setIndex] = useState(0);
  const current = certs[index];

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
      <div className="grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="relative aspect-[1280/905] border-b border-border bg-white md:border-b-0 md:border-r">
          <Image
            src={current.image}
            alt={current.title}
            fill
            sizes="(min-width: 768px) 576px, 92vw"
            className="object-contain"
          />
        </div>
        <div className="flex flex-col p-5 sm:p-6">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-accent-text">
            {certs.length} {t.countWord}
          </p>
          <h3 id={titleId} className="mt-2 text-xl font-semibold leading-snug tracking-[-0.01em]">
            {name}
          </h3>
          <ul className="mt-4 flex flex-col gap-1.5">
            {certs.map((c, i) => (
              <li key={c.slug}>
                <button
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                  className={`flex min-h-11 w-full flex-col justify-center rounded-lg border px-3 py-1.5 text-left text-[14px] leading-snug ${
                    i === index ? "border-accent-text/60 bg-bg" : "border-border hover:border-accent-text/40"
                  }`}
                >
                  <span className="font-medium">{c.title.replace(/^Soft Skill:\s*/, "")}</span>
                  <span className="text-[13px] text-muted">{monthYear(c.issued, lang)}</span>
                </button>
              </li>
            ))}
          </ul>
          {current.description && <p className="mt-4 text-[14px] leading-relaxed">{current.description}</p>}
          <div className="mt-6 flex items-center md:mt-auto md:pt-6">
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

/** One card standing for several certificates of the same series; the newest one is the cover. */
export function CertificateGroupCard({ name, certs }: { name: string; certs: Certificate[] }) {
  const t = useT().certificate;
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const cover = certs[0];
  return (
    <li
      data-certificate
      data-certificate-group
      className="reveal card-lift flex w-[calc((100%-0.75rem)/2)] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card hover:border-accent-text/40 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
    >
      <div className="relative aspect-[1280/905] border-b border-border bg-white">
        <Image
          src={cover.image}
          alt={cover.title}
          fill
          sizes="(min-width: 1024px) 352px, 50vw"
          className="object-contain"
        />
        <span className="absolute right-2 top-2 rounded-full bg-black/80 px-2.5 py-1 font-mono text-[11px] text-white">
          {certs.length} {t.countWord}
        </span>
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => setOpen(true)}
          className="absolute inset-0 cursor-zoom-in"
        />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <h3 className="text-[14px] font-semibold leading-snug sm:text-base">{name}</h3>
        <p className="mt-1 text-[13px] text-muted sm:text-[15px]">
          {cover.issuer} · {issuedRange(certs, lang)}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 pt-2">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-11 items-center font-mono text-[12px] uppercase tracking-[0.08em] text-accent-text underline-offset-4 hover:underline"
          >
            {t.details}<span className="sr-only"> {t.forTitle} {name}</span>
          </button>
        </div>
      </div>
      {open && <GroupDialog name={name} certs={certs} onClose={() => setOpen(false)} />}
    </li>
  );
}
