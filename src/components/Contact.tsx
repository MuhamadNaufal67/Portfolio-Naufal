import { site } from "@/lib/site";
import { Section } from "./Section";

const link =
  "rounded-md border border-border px-4 py-2 font-mono text-[14px] font-medium transition-colors hover:border-accent/40 hover:text-accent";

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className="max-w-[560px] text-muted">Open to internships and collaboration. The fastest way to reach me is email.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a className={link} href={`mailto:${site.email}`}>{site.email}</a>
        <a className={link} href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a className={link} href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </Section>
  );
}
