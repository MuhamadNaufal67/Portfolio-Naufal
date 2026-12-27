import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Avatar } from "./Avatar";
import { CvLink } from "./CvLink";
import { GitHubIcon, LinkedInIcon, MailIcon } from "./Icons";
import { Section } from "./Section";

const social =
  "ext-link inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-surface px-4 font-mono text-[13px] font-medium shadow-card transition-colors hover:border-accent-text/40 hover:text-accent-text";

const [emailUser, emailDomain] = site.email.split("@");

/**
 * Closing call to action. Stacked on phones and tablets; the email and profiles move to the
 * right only on large screens, where the address fits on one line.
 */
export function Contact({ avatarSrc, lang = DEFAULT_LANG }: { avatarSrc?: string | null; lang?: Lang }) {
  const t = getDict(lang);
  return (
    <Section id="contact" title={t.sections.contact}>
      <div className="reveal grid gap-8 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-10 lg:grid-cols-2 lg:items-end lg:gap-12">
        <div className="min-w-0">
          <Avatar src={avatarSrc} className="mb-6 w-24 sm:w-28" />
          <p className="max-w-[460px] text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-tight tracking-[-0.01em]">
            {t.contact.headline}
          </p>
          <p className="mt-3 text-muted">{t.contact.sub}</p>
        </div>

        <div className="min-w-0 lg:justify-self-end">
          <a
            href={`mailto:${site.email}`}
            className="inline-flex min-h-11 max-w-full items-center gap-3 rounded-lg py-1 font-mono text-[clamp(0.875rem,3.4vw,1.25rem)] font-medium text-accent-text underline-offset-4 hover:underline"
          >
            <MailIcon width={20} height={20} className="shrink-0" />
            {/* If the address must wrap on a very small screen, it breaks after the @, never mid-word. */}
            <span className="min-w-0">
              {emailUser}
              <wbr />@{emailDomain}
            </span>
          </a>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className={social} href={site.linkedin} target="_blank" rel="noopener noreferrer">
              <LinkedInIcon />
              LinkedIn
            </a>
            <a className={social} href={site.github} target="_blank" rel="noopener noreferrer">
              <GitHubIcon />
              GitHub
            </a>
            <CvLink lang={lang} className={social.replace("ext-link ", "")} />
          </div>
        </div>
      </div>
    </Section>
  );
}
