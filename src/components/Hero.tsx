"use client";

import { useEffect, useState } from "react";
import { useDecrypt } from "@/hooks/useDecrypt";
import type { Project } from "@/lib/schema";
import { TerminalPanel } from "./TerminalPanel";

export function Hero({ projects }: { projects: Project[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { phase, display, index, counter, press } = useDecrypt(projects);

  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto max-w-[1120px] px-5 pb-16 pt-16 md:pb-24 md:pt-24">
      <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-accent">Portfolio</p>
      <h1
        id="hero-title"
        className="mt-3 text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.05]"
      >
        Hi, I&apos;m Naufal.
      </h1>
      <p className="mt-4 max-w-[640px] text-muted">
        Information Systems student at Telkom University Jakarta and lab assistant for Information Systems Security.
      </p>
      {projects.length > 0 && (
        <div className="mt-10">
          <TerminalPanel
            ready={ready}
            phase={phase}
            display={display}
            project={index === null ? null : projects[index]}
            counter={counter}
            onPress={press}
          />
        </div>
      )}
    </section>
  );
}
