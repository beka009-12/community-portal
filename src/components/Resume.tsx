import type { FC } from "react";
import PageHeader from "./dashboard/PageHeader";
import Section from "./dashboard/Section";
import CertificateSection from "./resume-sections/CertificateSection";
import EducationSection from "./resume-sections/EducationSection";
import LanguageSection from "./resume-sections/LanguageSection";
import ResumeFile from "./resume-sections/ResumeFile";
import WorkSection from "./resume-sections/WorkSection";
import scss from "./Resume.module.scss";

// All sections read the same GET me/, so React Query sends it once.
const Resume: FC = () => {
  return (
    <div className={scss.Resume}>
      <PageHeader
        title="Резюме"
        description="Клиенты видят его на вашей странице на витрине, когда профиль заполнен."
      />
      <Section title="Файл резюме" description="Если резюме уже готово: его можно будет скачать со страницы.">
        <ResumeFile />
      </Section>
      <WorkSection />
      <EducationSection />
      <LanguageSection />
      <CertificateSection />
    </div>
  );
};

export default Resume;
