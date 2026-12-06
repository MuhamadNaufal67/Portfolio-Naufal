import { site } from "@/lib/site";
import { ArrowUpIcon, GitHubIcon, LinkedInIcon, MailIcon } from "./Icons";

const iconLink =
  "inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-accent-text/40 hover:text-accent-text";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
        <div className="flex items-center gap-2">
          <a className={iconLink} href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <GitHubIcon />
          </a>
          <a className={iconLink} href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
          <a className={iconLink} href={`mailto:${site.email}`} aria-label="Email">
            <MailIcon />
          </a>
          <a
            href="#top"
            className="ml-2 inline-flex h-11 items-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-accent-text"
          >
            <ArrowUpIcon width={14} height={14} />
            Kembali ke atas
          </a>
        </div>
      </div>
    </footer>
  );
}
