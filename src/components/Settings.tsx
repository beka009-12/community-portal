import type { FC } from "react";
import AccentPicker from "@/src/ui/AccentPicker";
import Section from "./dashboard/Section";
import SettingRow from "./dashboard/SettingRow";
import { PhoneThemeRow } from "./portal/PortalAccount";

// Kept in the browser, like the theme: it follows the device, not the
// account, and nobody else sees it. The public site keeps its own colour.
const Settings: FC = () => {
  return (
    <Section title="Оформление" description="Видно только вам и только в этом браузере.">
      <PhoneThemeRow />
      <SettingRow title="Цвет портала" description="Кнопки, ссылки, отметки и счётчики.">
        <AccentPicker />
      </SettingRow>
    </Section>
  );
};

export default Settings;
