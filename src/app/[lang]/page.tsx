import { notFound } from "next/navigation";
import { Certificates } from "@/components/Certificates";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";
import { getCertificates, getExperience, getProjects } from "@/lib/content";
import { isLang } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const projects = getProjects(lang);
  const experience = getExperience(lang);
  const certificates = getCertificates(lang);
  return (
    <>
      <Header hasExperience={experience.length > 0} hasCertificates={certificates.length > 0} lang={lang} />
      <main>
        <Hero projects={projects} lang={lang} />
        <Work projects={projects} lang={lang} />
        <Experience entries={experience} certificates={certificates} lang={lang} />
        <Certificates entries={certificates} lang={lang} />
        <Contact lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}
