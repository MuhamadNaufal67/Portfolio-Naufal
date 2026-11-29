import { Certificates } from "@/components/Certificates";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";
import { getCertificates, getExperience, getProjects } from "@/lib/content";

export default function Home() {
  const projects = getProjects();
  const experience = getExperience();
  const certificates = getCertificates();
  return (
    <>
      <Header hasExperience={experience.length > 0} hasCertificates={certificates.length > 0} />
      <main>
        <Hero projects={projects} />
        <Work projects={projects} />
        <Experience entries={experience} certificates={certificates} />
        <Certificates entries={certificates} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
