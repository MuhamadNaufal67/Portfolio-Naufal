import type { Metadata } from "next";
import "./globals.css";
import NotFoundPage from "@/components/NotFoundPage";
import { getDict } from "@/lib/i18n";
import { fontClasses } from "./fonts";

export const metadata: Metadata = { title: getDict("id").meta.notFoundTitle };

/** Any address the site does not have. Shown in Indonesian, the site's default language. */
export default function GlobalNotFound() {
  return (
    <html lang="id" className={fontClasses}>
      <body>
        <NotFoundPage />
      </body>
    </html>
  );
}
