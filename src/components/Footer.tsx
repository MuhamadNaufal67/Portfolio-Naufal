import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-[1120px] px-5 py-8 font-mono text-[12px] uppercase tracking-[0.08em] text-muted">
        © {new Date().getFullYear()} {site.name}
      </div>
    </footer>
  );
}
