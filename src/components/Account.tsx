import { type FC, Suspense } from "react";
import DeleteAccount from "./account-sections/DeleteAccount";
import PasswordForm from "./account-sections/PasswordForm";
import ProfileForm from "./account-sections/ProfileForm";
import ProfileHero from "./account-sections/ProfileHero";
import ProfileLinks from "./account-sections/ProfileLinks";
import Section from "./dashboard/Section";
import { Columns } from "./portal/Columns";
import { PhoneAccountRows } from "./portal/PortalAccount";
import SettingRow from "./dashboard/SettingRow";
import scss from "./Account.module.scss";

// The card on top is how the showcase shows the member. Under it, on the
// left, what clients read (name, skills, bio); on the right, the links and
// the account's own settings. Each part loads and saves on its own.
const Account: FC = () => {
  return (
    <div className={scss.Account}>
      <ProfileHero />
      <Columns
        aside={
          <>
            <ProfileLinks />
            <Section title="Аккаунт">
              <SettingRow title="Пароль" description="Для смены нужен текущий пароль. После смены войдите заново.">
                <PasswordForm />
              </SettingRow>
              <Suspense fallback={null}>
                <PhoneAccountRows />
              </Suspense>
              <SettingRow title="Удаление аккаунта" description="Профиль пропадёт с витрины, из команд и проектов. Восстановить его нельзя.">
                <DeleteAccount />
              </SettingRow>
            </Section>
          </>
        }
      >
        <ProfileForm />
      </Columns>
    </div>
  );
};

export default Account;
