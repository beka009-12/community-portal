import type { FC } from "react";
import DeleteAccount from "./account-sections/DeleteAccount";
import LogoutButton from "./account-sections/LogoutButton";
import PasswordForm from "./account-sections/PasswordForm";
import ProfileForm from "./account-sections/ProfileForm";
import ProfileHero from "./account-sections/ProfileHero";
import ProfileLinks from "./account-sections/ProfileLinks";
import Section from "./dashboard/Section";
import { Columns } from "./portal/Columns";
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
              {/* Titles and buttons only: what each one does is said in its dialog. */}
              <SettingRow title="Пароль">
                <PasswordForm />
              </SettingRow>
              <SettingRow title="Выход">
                <LogoutButton />
              </SettingRow>
              <SettingRow title="Удаление аккаунта">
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
