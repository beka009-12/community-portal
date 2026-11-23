import type { FC } from "react";
import AccentPicker from "@/src/ui/AccentPicker";
import ThemeSwitcher from "@/src/ui/ThemeSwitcher";
import LogoutButton from "./account-sections/LogoutButton";
import Section from "./dashboard/Section";
import scss from "./Settings.module.scss";

// Kept in the browser, like the theme: it follows the device, not the
// account, and nobody else sees it (the page's description says so). The
// public site keeps its own colour. Shared by the cabinet and the admin.
const Settings: FC = () => (
  <div className={scss.Settings}>
    <Section title="Тема">
      <ThemeSwitcher wide />
    </Section>
    <Section title="Цвет портала" description="Кнопки, ссылки, отметки и счётчики.">
      <AccentPicker />
    </Section>
    <div className={scss.leave}>
      <LogoutButton />
    </div>
  </div>
);

export default Settings;
