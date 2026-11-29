import { ProjectButtons } from "./ProjectButtons";
import type { Project } from "@/lib/schema";
import type { Phase } from "@/lib/reel";

type Props = {
  ready: boolean;
  phase: Phase;
  display: string;
  project: Project | null;
  counter: string;
  onPress: () => void;
};

export function TerminalPanel({ ready, phase, display, project, counter, onPress }: Props) {
  const busy = phase === "spinning" || phase === "locked";
  const printed = phase === "printed" && project;
  return (
    <div className="mx-auto w-full max-w-[760px] overflow-hidden rounded-[14px] border border-border bg-surface">
      <div className="flex h-9 items-center gap-2 border-b border-border px-4">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-border" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-border" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="ml-2 font-mono text-[12px] text-muted">naufal@portfolio ~</span>
      </div>

      <div className="px-5 py-6 font-mono text-[14px] font-medium">
        {!ready ? (
          <p className="text-muted">
            <span className="text-accent">$</span> ls projects/ — all projects are listed in the Work section below.
          </p>
        ) : (
          <>
            <p className="flex min-h-[2.25rem] items-center gap-2 text-[clamp(1.125rem,4vw,1.75rem)] tracking-[0.08em] text-accent">
              <span aria-hidden className="text-muted">$</span>
              <span aria-hidden>{display}</span>
              {!busy && <span aria-hidden className="cursor" />}
              {display === "" && phase === "idle" && <span className="sr-only">Waiting for input</span>}
            </p>

            <div className="mt-5 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onPress}
                disabled={busy}
                aria-label="Decrypt a random project"
                className="rounded-md border border-accent bg-accent px-4 py-2 text-[12px] uppercase tracking-[0.08em] text-bg transition-opacity enabled:hover:opacity-90 disabled:opacity-50"
              >
                {busy ? "Decrypting…" : phase === "printed" ? "Decrypt again" : "Decrypt"}
              </button>
              <span className="text-[12px] tracking-[0.08em] text-muted">{counter}</span>
            </div>

            {printed && (
              <article className="mt-6 rounded-xl border border-border bg-bg p-4">
                <p className="text-[12px] uppercase tracking-[0.08em] text-muted">// receipt</p>
                <h3 className="mt-1 font-sans text-lg font-semibold text-text">{project.title}</h3>
                <p className="mt-1 font-sans text-[16px] font-normal text-text">{project.summary}</p>
                {project.stack.length > 0 && (
                  <p className="mt-2 text-[12px] text-muted">stack: {project.stack.join(" · ")}</p>
                )}
                <ProjectButtons project={project} />
              </article>
            )}
          </>
        )}
        <p className="sr-only" aria-live="polite">
          {printed ? `${project.title}: ${project.summary}` : ""}
        </p>
      </div>
    </div>
  );
}
