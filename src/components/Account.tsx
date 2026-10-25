import type { FC } from "react";
import DeleteAccount from "./account-sections/DeleteAccount";
import PasswordForm from "./account-sections/PasswordForm";
import ProfileForm from "./account-sections/ProfileForm";
import ProfileHero from "./account-sections/ProfileHero";
import Section from "./dashboard/Section";
import SettingRow from "./dashboard/SettingRow";
import scss from "./Account.module.scss";

// The card on top is how the showcase shows the member; below, cards to
// edit it, then the account's own settings. Each part loads and saves on
// its own.
const Account: FC = () => {
  return (
    <div className={scss.Account}>
      <ProfileHero />
      <ProfileForm />
      <Section title="Аккаунт">
        <SettingRow title="Пароль" description="Для смены нужен текущий пароль. После смены войдите заново.">
          <PasswordForm />
        </SettingRow>
        <SettingRow title="Удаление аккаунта" description="Профиль пропадёт с витрины, из команд и проектов. Восстановить его нельзя.">
          <DeleteAccount />
        </SettingRow>
      </Section>
    </div>
  );
};

export default Account;
