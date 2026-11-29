export const site = {
  name: "Muhamad Naufal Nazih",
  email: "muhamadnaufalnazih@gmail.com",
  linkedin: "https://www.linkedin.com/in/muhamad-naufal-nazih-59328b312",
  github: "https://github.com/MuhamadNaufal67",
} as const;

export function navItems(hasExperience: boolean, hasCertificates: boolean) {
  return [
    { label: "Work", href: "#work" },
    ...(hasExperience ? [{ label: "Experience", href: "#experience" }] : []),
    ...(hasCertificates ? [{ label: "Certificates", href: "#certificates" }] : []),
    { label: "Contact", href: "#contact" },
  ];
}
