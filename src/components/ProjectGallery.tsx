"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import type { Project } from "@/lib/schema";
import { useLang, useT } from "./I18n";

type Shot = { image: string; alt: string };

/** The cover first, then the extra screenshots, in file order. */
export function projectShots(project: Pick<Project, "image" | "imageAlt" | "gallery">): Shot[] {
  const cover = project.image && project.imageAlt ? [{ image: project.image, alt: project.imageAlt }] : [];
  return [...cover, ...(project.gallery ?? [])];
}

/** Same modal pattern as the certificates: native <dialog>, Esc and backdrop close it, focus returns. */
function GalleryDialog({
  title,
  shots,
  start,
  onClose,
}: {
  title: string;
  shots: Shot[];
  start: number;
  onClose: () => void;
}) {
  const t = useT().gallery;
  const lang = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [index, setIndex] = useState(start);
  const current = shots[index];
  const go = useCallback((step: number) => setIndex((i) => (i + step + shots.length) % shots.length), [shots.length]);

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
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="m-auto max-h-[94vh] w-[min(94vw,64rem)] overflow-auto rounded-2xl border border-border bg-surface p-0 text-text shadow-card backdrop:bg-black/60"
    >
      <div className="relative aspect-[16/10] border-b border-border bg-bg">
        <Image
          src={current.image}
          alt={current.alt}
          fill
          sizes="(min-width: 1024px) 1024px, 94vw"
          className="object-contain"
        />
      </div>
      <div className="p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h3 id={titleId} className="text-lg font-semibold tracking-[-0.01em]">
              {title}
            </h3>
            <p lang={lang} className="mt-1 text-[14px] leading-relaxed text-muted" aria-live="polite">
              {current.alt}
            </p>
          </div>
          <p className="shrink-0 font-mono text-[12px] uppercase tracking-[0.08em] text-muted" aria-hidden="true">
            {index + 1} / {shots.length}
          </p>
        </div>
        <ul className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-6" aria-label={t.pick}>
          {shots.map((s, i) => (
            <li key={s.image}>
              <button
                type="button"
                aria-pressed={i === index}
                aria-label={t.thumbAria(i + 1, shots.length)}
                onClick={() => setIndex(i)}
                className={`relative block aspect-[16/10] w-full overflow-hidden rounded-md border ${
                  i === index ? "border-accent-text ring-2 ring-accent-text/40" : "border-border opacity-80 hover:opacity-100"
                }`}
              >
                <Image src={s.image} alt="" fill sizes="120px" className="object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-bg px-4 font-mono text-[12px] uppercase tracking-[0.08em] text-text hover:border-accent-text/40"
          >
            {t.prev}
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-bg px-4 font-mono text-[12px] uppercase tracking-[0.08em] text-text hover:border-accent-text/40"
          >
            {t.next}
          </button>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="ml-auto inline-flex min-h-11 items-center rounded-lg border border-border bg-bg px-4 font-mono text-[12px] uppercase tracking-[0.08em] text-text hover:border-accent-text/40"
          >
            {t.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/**
 * Card header for a project with several screenshots: the cover, a strip of thumbnails under it,
 * and a viewer that opens on whichever one was clicked. Nothing here needs a live site.
 */
export function ProjectGallery({ project, lang = DEFAULT_LANG }: { project: Project; lang?: Lang }) {
  const t = getDict(lang).gallery;
  const shots = projectShots(project);
  const [open, setOpen] = useState<number | null>(null);
  const cover = shots[0];
  return (
    <>
      <div data-project-shot data-gallery className="border-b border-border bg-bg">
        <div className="project-shot relative aspect-[16/10] overflow-hidden">
          <Image
            src={cover.image}
            alt={cover.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            loading="lazy"
            className="object-cover object-top"
          />
          <span className="absolute right-2 top-2 rounded-full bg-black/80 px-2.5 py-1 font-mono text-[11px] text-white">
            {shots.length} {t.count}
          </span>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setOpen(0)}
            className="absolute inset-0 cursor-zoom-in"
          />
        </div>
        <ul className="grid grid-cols-5 gap-1.5 p-1.5" aria-label={t.listAria(project.title)}>
          {shots.slice(0, 5).map((s, i) => (
            <li key={s.image}>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={t.openAria(i + 1, shots.length, s.alt)}
                onClick={() => setOpen(i)}
                className="relative block aspect-[16/10] w-full overflow-hidden rounded border border-border hover:border-accent-text/60"
              >
                <Image src={s.image} alt="" fill sizes="96px" loading="lazy" className="object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open !== null && <GalleryDialog title={project.title} shots={shots} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}
