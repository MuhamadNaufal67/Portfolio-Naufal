"use client";

import { useEffect, useState } from "react";
import { useDecrypt } from "@/hooks/useDecrypt";
import type { Project } from "@/lib/schema";
import { TerminalPanel } from "./TerminalPanel";

export function DecryptTerminal({ projects }: { projects: Project[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { phase, display, index, counter, press } = useDecrypt(projects);

  return (
    <TerminalPanel
      ready={ready}
      phase={phase}
      display={display}
      project={index === null ? null : projects[index]}
      counter={counter}
      onPress={press}
      projects={projects}
    />
  );
}
