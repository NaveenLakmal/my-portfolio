import { useMemo, useState } from 'react';
import profileData from '../data/profile.json';
import { useActiveSection } from '../hooks/useActiveSection';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Experience from '../components/sections/Experience';
import Projects from '../components/sections/Projects';
import Skills from '../components/sections/Skills';
import Education from '../components/sections/Education';
import Contact from '../components/sections/Contact';
import CvNoticeModal from '../components/common/CvNoticeModal';

export default function Home() {
  const [cvModalOpen, setCvModalOpen] = useState(false);

  const sectionIds = useMemo(
    () => profileData.navigation.map((item) => item.id),
    [],
  );

  const activeSection = useActiveSection(sectionIds);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <Navbar
        activeSection={activeSection}
        onCvAction={() => setCvModalOpen(true)}
      />

      <main className="flex-1">
        <Hero onCvAction={() => setCvModalOpen(true)} />
        <About />
        <Experience onCvAction={() => setCvModalOpen(true)} />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>

      <Footer />

      <CvNoticeModal
        isOpen={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
        note={profileData.cvPlaceholderNote}
        ownerName={profileData.name}
      />
    </div>
  );
}
