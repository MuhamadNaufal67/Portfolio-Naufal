"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { ProjectButtons } from "./ProjectButtons";
import type { Project } from "@/lib/schema";
import type { Phase } from "@/lib/reel";
import { dict } from "@/lib/i18n";
import { useLang, useT } from "./I18n";

type Props = {
  ready: boolean;
  phase: Phase;
  display: string;
  project: Project | null;
  counter: string;
  onPress: () => void;
  /** Every project the reel can print. Used only to reserve the height of the longest receipt. */
  projects?: Project[];
  /**
   * "inline": the Decrypt button sits inside the screen (default).
   * "external": the hero machine renders it as a keycap below the screen; the screen only shows the counter.
   */
  controls?: "inline" | "external";
  /**
   * External mode only: what the screen shows while idle, like a console's welcome screen.
   * Decorative (aria-hidden): the page heading already says it.
   */
  greeting?: { title: string; line: string };
};

type KeyProps = { phase: Phase; onPress: () => void; variant?: "button" | "keycap" };

/**
 * The Decrypt control. aria-disabled instead of disabled: it keeps keyboard focus while the reel
 * runs, so Enter works again right after the result prints; press() ignores presses while busy.
 * Enter clicks on keydown and never sets :active, so the pressed look is mirrored for Enter and Space.
 */
export function DecryptKey({ phase, onPress, variant = "button" }: KeyProps) {
  const t = useT().terminal;
  const busy = phase === "spinning" || phase === "locked";
  const [pressed, setPressed] = useState(false);
  useEffect(() => setPressed(false), [phase]);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) setPressed(true);
  };
  const release = () => setPressed(false);
  const label = busy ? t.busy : phase === "printed" ? t.again : t.run;
  return (
    <button
      type="button"
      onClick={onPress}
      onKeyDown={onKeyDown}
      onKeyUp={release}
      onBlur={release}
      aria-disabled={busy || undefined}
      data-pressed={pressed || undefined}
      aria-label={t.runAria}
      className={
        variant === "keycap"
          ? "keycap keycap-go decrypt-key"
          : "decrypt-btn inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-[12px] uppercase tracking-[0.08em] sm:px-4"
      }
    >
      {variant === "keycap" ? (
        <>
          <span className="keycap-label">{label}</span>
          {!busy && (
            <span aria-hidden data-hint className="press-hint keycap-hint">
              ↵
            </span>
          )}
        </>
      ) : (
        label
      )}
    </button>
  );
}

/** Visible status label per phase. Text, not only color, carries the state. */
export const STATUS_LABEL: Record<Phase, string> = {
  idle: dict.id.terminal.idle,
  spinning: dict.id.terminal.spinning,
  locked: dict.id.terminal.locked,
  printed: dict.id.terminal.printed,
};

/**
 * How many leading characters of `display` have settled on `target`.
 * While spinning nothing is settled; in "locked" the reel settles left to right,
 * so the settled part is the longest prefix that already matches the target.
 */
export function settledCount(phase: Phase, display: string, target: string): number {
  if (phase === "spinning") return 0;
  if (phase !== "locked") return display.length;
  let i = 0;
  while (i < display.length && i < target.length && display[i] === target[i]) i++;
  return i;
}

/** Hint shown after the prompt while idle. Visual only; screen readers get the sr-only text. */
export const GHOST_TEXT = dict.id.terminal.ghost;

function Receipt({ project, sizer = false }: { project: Project; sizer?: boolean }) {
  const lang = useLang();
  const t = useT().terminal;
  return (
    <article
      aria-hidden={sizer || undefined}
      data-receipt={sizer ? "sizer" : "live"}
      className={`receipt-paper rounded-xl border border-term-border bg-term-card p-4 sm:p-5 ${sizer ? "invisible hidden lg:block" : "receipt-live"}`}
    >
      <p className="text-[12px] uppercase tracking-[0.08em] text-term-muted">{t.result}</p>
      <h3 className="mt-1 font-sans text-lg font-semibold text-term-text">{project.title}</h3>
      <p lang={lang} className="mt-1 font-sans text-[16px] font-normal text-term-text">{project.summary}</p>
      {project.stack.length > 0 && <p className="mt-2 text-[12px] text-term-muted">{t.stack} {project.stack.join(" · ")}</p>}
      <ProjectButtons project={project} tone="terminal" lang={lang} />
    </article>
  );
}

export function TerminalPanel({ ready, phase, display, project, counter, onPress, projects = [], controls = "inline", greeting }: Props) {
  const t = useT().terminal;
  const busy = phase === "spinning" || phase === "locked";
  const printed = phase === "printed" && project;
  const settled = settledCount(phase, display, project?.reelName ?? display);
  const external = controls === "external";
  const greet = external && greeting && display === "" && phase === "idle" ? greeting : null;

  return (
    <div
      data-phase={ready ? phase : "static"}
      className="terminal w-full overflow-hidden rounded-2xl border border-term-border bg-term-bg text-term-text"
    >
      <div className="flex h-10 items-center gap-2 border-b border-term-border px-4 sm:px-5">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-term-border" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-term-border" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-term-border" />
        <span className="ml-2 min-w-0 truncate font-mono text-[12px] text-term-muted">naufal / portfolio.exe</span>
        {ready && (
          <span
            aria-hidden
            data-status
            className="status ml-auto flex shrink-0 items-center gap-2 font-mono text-[12px] uppercase tracking-[0.08em]"
          >
            <span className="status-dot" />
            {t[phase]}
          </span>
        )}
      </div>

      <div className="px-5 py-7 font-mono text-[14px] font-medium sm:px-7 sm:py-8">
        {!ready ? (
          <p className="text-term-muted">
            <span className="text-term-accent">$</span> {t.noJs.replace(/^\$ /, "")}
          </p>
        ) : (
          <>
            <p className="flex min-h-[2.75rem] items-center gap-x-2 text-[clamp(1.125rem,4vw,1.75rem)] tracking-[0.08em]">
              <span aria-hidden className="text-term-muted">{greet ? ">" : "$"}</span>
              {greet && (
                <span aria-hidden data-greeting className="greeting min-w-0 text-term-accent normal-case tracking-[0.02em]">
                  {greet.title}
                </span>
              )}
              <span aria-hidden className="reel">
                {Array.from(display, (ch, i) => {
                  const state = i < settled ? (phase === "locked" && i === settled - 1 ? "fresh" : "settled") : "scrambled";
                  return (
                    <span key={i} data-char={state} className={state === "scrambled" ? "text-term-muted" : "text-term-accent"}>
                      {ch}
                    </span>
                  );
                })}
              </span>
              {!busy && <span aria-hidden className="cursor" />}
              {display === "" && phase === "idle" && !greet && (
                <span aria-hidden data-ghost className="min-w-0 text-[14px] font-normal leading-snug tracking-normal text-term-muted">
                  {t.ghost}
                </span>
              )}
              {display === "" && phase === "idle" && <span className="sr-only">{t.waiting}</span>}
            </p>

            {controls === "inline" ? (
              <div className="mt-6 flex min-h-11 items-center justify-between gap-3">
                <div className="flex shrink-0 items-center gap-3">
                  <DecryptKey phase={phase} onPress={onPress} />
                  {!busy && (
                    <span aria-hidden data-hint className="press-hint hidden rounded border border-term-border px-1.5 py-0.5 text-[12px] text-term-muted sm:inline-block">
                      ↵ enter
                    </span>
                  )}
                </div>
                <span data-counter className="min-w-0 text-right text-[12px] leading-snug tracking-[0.08em] text-term-muted">
                  {counter}
                </span>
              </div>
            ) : greet ? (
              <p aria-hidden data-greeting-line className="mt-2 font-sans text-[15px] font-normal leading-snug text-term-text">
                {greet.line}
              </p>
            ) : (
              <p data-counter className="mt-3 text-[12px] tracking-[0.08em] text-term-muted">
                {counter}
              </p>
            )}

            {/*
              Receipt slot. From lg up (text beside the terminal) every receipt is stacked
              invisibly in one grid cell, so the slot is as tall as the longest receipt and the
              panel never grows when a result prints, which would shift the text column. Below lg
              the hero is stacked, nothing can shift, so the lock is off: sizers and the empty
              frame are not displayed and the terminal stays short until a result prints.
              Sizers are invisible and aria-hidden: not focusable, not read.
            */}
            <div
              data-receipt-slot
              className={`grid lg:mt-6 [&>*]:col-start-1 [&>*]:row-start-1 ${printed || (external && phase === "idle") ? "mt-6" : ""}`}
            >
              {projects.map((p) => (
                <Receipt key={p.slug} project={p} sizer />
              ))}
              {printed ? (
                <Receipt project={project} />
              ) : external ? (
                phase === "idle" && (
                  <p aria-hidden data-receipt="hint" className="self-end text-[13px] font-normal text-term-muted">
                    {t.hintPress} <span className="rounded border border-term-border px-1.5 py-0.5 text-term-text">{t.hintKey}</span>{" "}
                    {t.hintRest}
                  </p>
                )
              ) : (
                <div aria-hidden data-receipt="empty" className="hidden rounded-xl border border-dashed border-term-border p-4 sm:p-5 lg:block">
                  <p className="text-[12px] uppercase tracking-[0.08em] text-term-muted">{t.result}</p>
                </div>
              )}
            </div>
          </>
        )}
        <p className="sr-only" aria-live="polite">
          {printed ? `${project.title}: ${project.summary}` : ""}
        </p>
      </div>
    </div>
  );
}
