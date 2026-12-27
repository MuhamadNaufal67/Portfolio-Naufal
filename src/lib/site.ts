import { DEFAULT_LANG, getDict, type Lang } from "./i18n";

export const site = {
  name: "Muhamad Naufal Nazih",
  email: "muhamadnaufalnazih@gmail.com",
  linkedin: "https://www.linkedin.com/in/muhamad-naufal-nazih-59328b312",
  github: "https://github.com/MuhamadNaufal67",
} as const;

export function navItems(hasExperience: boolean, hasCertificates: boolean, lang: Lang = DEFAULT_LANG) {
  const t = getDict(lang).nav;
  return [
    { label: t.work, href: "#work" },
    ...(hasExperience ? [{ label: t.experience, href: "#experience" }] : []),
    ...(hasCertificates ? [{ label: t.certificates, href: "#certificates" }] : []),
    { label: t.contact, href: "#contact" },
  ];
}
