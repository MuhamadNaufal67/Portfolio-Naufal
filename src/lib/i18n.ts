/**
 * Site languages. Indonesian is the source language: it lives at "/" and in content/*.json.
 * English lives at "/en" and in content/en/*.json (see content.ts). Every visible UI string
 * that is not content is in the dictionary below, so a third language is one more entry.
 */
export const LANGS = ["id", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "id";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGS as readonly string[]).includes(value);
}

/** Path of the home page in a language: "/" for Indonesian, "/en" for English. */
export function homePath(lang: Lang): string {
  return lang === DEFAULT_LANG ? "/" : `/${lang}`;
}

/** BCP 47 tags used for dates, <html lang> and Open Graph. */
export const LOCALE: Record<Lang, { date: string; og: string; name: string; short: string }> = {
  id: { date: "id-ID", og: "id_ID", name: "Bahasa Indonesia", short: "ID" },
  en: { date: "en-US", og: "en_US", name: "English", short: "EN" },
};

const id = {
  meta: {
    title: "Muhamad Naufal Nazih — Portofolio",
    description:
      "Portofolio Muhamad Naufal Nazih, mahasiswa Sistem Informasi Telkom University Jakarta: proyek web, pengalaman, dan sertifikat.",
    ogAlt: "Muhamad Naufal Nazih, mahasiswa Sistem Informasi Telkom University Jakarta",
    ogLabel: "Portofolio",
    ogLine: "Mahasiswa Sistem Informasi · Telkom University Jakarta",
    notFoundTitle: "Halaman tidak ditemukan — Muhamad Naufal Nazih",
  },
  skip: "Lewati ke konten",
  nav: {
    aria: "Navigasi utama",
    menu: "Menu",
    work: "Proyek",
    experience: "Pengalaman",
    certificates: "Sertifikat",
    contact: "Kontak",
  },
  /** Short labels on the hero machine's keycaps. */
  keys: { work: "Proyek", experience: "Riwayat", certificates: "Sertif", contact: "Kontak", aria: "Pintasan mesin" },
  lang: { aria: "Bahasa", switchTo: "Ganti bahasa ke" },
  hero: {
    badge: "Terbuka untuk magang",
    hello: "Halo, saya",
    name: "Naufal.",
    intro: "Mahasiswa Sistem Informasi Telkom University Jakarta dan asisten laboratorium Keamanan Sistem Informasi.",
    viewWork: "Lihat proyek",
    contact: "Kontak",
    role: "Asisten lab · Keamanan SI",
    stackAria: "Teknologi utama",
    greetingTitle: "Halo, saya Naufal.",
    greetingLine: "Sistem Informasi · Telkom University Jakarta",
  },
  ticker: { open: "Terbuka untuk magang", projects: "proyek", certificates: "sertifikat" },
  sections: {
    work: "Proyek",
    featured: "Proyek unggulan",
    more: "Proyek lainnya",
    experience: "Pengalaman",
    certificates: "Sertifikat",
    contact: "Kontak",
  },
  project: {
    statusLive: "Online",
    statusDemo: "Demo langsung",
    statusRepo: "Repositori",
    statusPrivate: "Privat",
    stackAria: "Teknologi",
    role: "Peran:",
    demo: "Demo Langsung",
    repo: "Repo",
  },
  gallery: {
    count: "gambar",
    listAria: (title: string) => `Gambar ${title}`,
    openAria: (i: number, n: number, alt: string) => `Buka gambar ${i} dari ${n}: ${alt}`,
    thumbAria: (i: number, n: number) => `Gambar ${i} dari ${n}`,
    pick: "Pilih gambar",
    prev: "Sebelumnya",
    next: "Berikutnya",
    close: "Tutup",
  },
  experience: { viewCertificate: "Lihat sertifikat" },
  certificate: {
    one: "Sertifikat",
    countWord: "sertifikat",
    details: "Lihat detail",
    forTitle: "untuk",
    download: "Unduh PDF",
    close: "Tutup",
  },
  contact: {
    headline: "Terbuka untuk magang dan kolaborasi.",
    sub: "Cara tercepat menghubungi saya adalah lewat email.",
  },
  cv: { download: "Unduh CV", photoAlt: "Foto Muhamad Naufal Nazih" },
  footer: { top: "Kembali ke atas" },
  terminal: {
    idle: "SIAGA",
    spinning: "MENDEKRIPSI",
    locked: "TERKUNCI",
    printed: "SELESAI",
    ghost: "jalankan dekripsi untuk melihat proyek",
    busy: "Mendekripsi…",
    again: "Dekripsi lagi",
    run: "Dekripsi",
    runAria: "Dekripsi proyek acak",
    result: "// hasil",
    stack: "teknologi:",
    waiting: "Menunggu input",
    noJs: "$ ls projects/ — semua proyek ada di bagian Proyek di bawah.",
    hintPress: "Tekan",
    hintKey: "DEKRIPSI ↵",
    hintRest: "untuk mengambil proyek acak.",
    counter: (shown: number, n: number) => `${shown}/${n} proyek`,
  },
  notFound: {
    open: "open ./halaman-ini",
    error: "error 404: halaman tidak ditemukan",
    title: "Halaman tidak ditemukan",
    body: "Halaman yang kamu cari tidak ada atau sudah dipindahkan.",
    home: "Kembali ke portofolio",
    work: "Lihat proyek",
  },
};

export type Dict = typeof id;

const en: Dict = {
  meta: {
    title: "Muhamad Naufal Nazih — Portfolio",
    description:
      "Portfolio of Muhamad Naufal Nazih, an Information Systems student at Telkom University Jakarta: web projects, experience, and certificates.",
    ogAlt: "Muhamad Naufal Nazih, Information Systems student at Telkom University Jakarta",
    ogLabel: "Portfolio",
    ogLine: "Information Systems student · Telkom University Jakarta",
    notFoundTitle: "Page not found — Muhamad Naufal Nazih",
  },
  skip: "Skip to content",
  nav: {
    aria: "Main navigation",
    menu: "Menu",
    work: "Projects",
    experience: "Experience",
    certificates: "Certificates",
    contact: "Contact",
  },
  keys: { work: "Work", experience: "History", certificates: "Certs", contact: "Contact", aria: "Machine shortcuts" },
  lang: { aria: "Language", switchTo: "Switch language to" },
  hero: {
    badge: "Open to internships",
    hello: "Hi, I'm",
    name: "Naufal.",
    intro: "Information Systems student at Telkom University Jakarta and lab assistant for Information Systems Security.",
    viewWork: "View projects",
    contact: "Contact",
    role: "Lab assistant · IS Security",
    stackAria: "Core technologies",
    greetingTitle: "Hi, I'm Naufal.",
    greetingLine: "Information Systems · Telkom University Jakarta",
  },
  ticker: { open: "Open to internships", projects: "projects", certificates: "certificates" },
  sections: {
    work: "Projects",
    featured: "Featured projects",
    more: "More projects",
    experience: "Experience",
    certificates: "Certificates",
    contact: "Contact",
  },
  project: {
    statusLive: "Online",
    statusDemo: "Live demo",
    statusRepo: "Repository",
    statusPrivate: "Private",
    stackAria: "Technologies",
    role: "Role:",
    demo: "Live Demo",
    repo: "Repo",
  },
  gallery: {
    count: "images",
    listAria: (title: string) => `Images of ${title}`,
    openAria: (i: number, n: number, alt: string) => `Open image ${i} of ${n}: ${alt}`,
    thumbAria: (i: number, n: number) => `Image ${i} of ${n}`,
    pick: "Choose an image",
    prev: "Previous",
    next: "Next",
    close: "Close",
  },
  experience: { viewCertificate: "View certificate" },
  certificate: {
    one: "Certificate",
    countWord: "certificates",
    details: "View details",
    forTitle: "for",
    download: "Download PDF",
    close: "Close",
  },
  contact: {
    headline: "Open to internships and collaboration.",
    sub: "The fastest way to reach me is by email.",
  },
  cv: { download: "Download CV", photoAlt: "Photo of Muhamad Naufal Nazih" },
  footer: { top: "Back to top" },
  terminal: {
    idle: "READY",
    spinning: "DECRYPTING",
    locked: "LOCKED",
    printed: "DONE",
    ghost: "run decrypt to see a project",
    busy: "Decrypting…",
    again: "Decrypt again",
    run: "Decrypt",
    runAria: "Decrypt a random project",
    result: "// result",
    stack: "stack:",
    waiting: "Waiting for input",
    noJs: "$ ls projects/ — every project is in the Projects section below.",
    hintPress: "Press",
    hintKey: "DECRYPT ↵",
    hintRest: "to pick a random project.",
    counter: (shown: number, n: number) => `${shown}/${n} projects`,
  },
  notFound: {
    open: "open ./this-page",
    error: "error 404: page not found",
    title: "Page not found",
    body: "The page you are looking for does not exist or has moved.",
    home: "Back to the portfolio",
    work: "View projects",
  },
};

export const dict: Record<Lang, Dict> = { id, en };

export function getDict(lang: Lang): Dict {
  return dict[lang];
}
