import type { FC } from "react";
import PortalHeader from "./portal/PortalHeader";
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
      <PortalHeader
        area="account"
        title="Резюме"
        description="Клиенты видят его на вашей странице на витрине, когда профиль заполнен."
      />
      <div className={scss.layout}>
        <ResumeFile />
        <div className={scss.sections}>
          <WorkSection />
          <EducationSection />
          <LanguageSection />
          <CertificateSection />
        </div>
      </div>
    </div>
  );
};

export default Resume;
