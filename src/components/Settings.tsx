import type { FC } from "react";
import AccentPicker from "@/src/ui/AccentPicker";
import SnowSwitch from "@/src/ui/snow-switch";
import { ThemeCards } from "@/src/ui/ThemeSwitcher";
import LogoutButton from "./account-sections/LogoutButton";
import Section from "./dashboard/Section";
import { Columns } from "./portal/Columns";
import scss from "./Settings.module.scss";

// Kept in the browser, like the theme: it follows the device, not the
// account, and nobody else sees it (the page's description says so). The
// public site keeps its own colour. Shared by the cabinet and the admin.
// The logout stays here for phones, where the rail with its button is gone.
const Settings: FC = () => (
  <Columns
    aside={
      <Section title="Выход" description="Только в этом браузере. Тема и цвет останутся.">
        <div className={scss.leave}>
          <LogoutButton />
        </div>
      </Section>
    }
  >
    <Section title="Оформление">
      <div className={scss.group}>
        <h3 className={scss.groupTitle}>Тема</h3>
        <ThemeCards />
      </div>
      <div className={scss.group}>
        <div className={scss.groupHead}>
          <h3 className={scss.groupTitle}>Цвет портала</h3>
          <p className={scss.groupText}>Кнопки, ссылки, отметки и счётчики.</p>
        </div>
        <AccentPicker />
      </div>
      <SnowSwitch />
    </Section>
  </Columns>
);

export default Settings;
