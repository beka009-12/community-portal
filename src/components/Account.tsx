import type { FC } from "react";
import DeleteAccount from "./account-sections/DeleteAccount";
import LogoutButton from "./account-sections/LogoutButton";
import PasswordForm from "./account-sections/PasswordForm";
import ProfileForm from "./account-sections/ProfileForm";
import ProfileHero from "./account-sections/ProfileHero";
import ProfileLinks from "./account-sections/ProfileLinks";
import ShowcaseSetting from "./account-sections/showcase-setting";
import Section from "./dashboard/Section";
import { Columns } from "./portal/Columns";
import SettingRow from "./dashboard/SettingRow";
import scss from "./Account.module.scss";

// The card on top is how the showcase shows the member. Below, on the left,
// what clients read (name, skills, bio); on the right, the links and the
// account's own settings. Each part loads and saves on its own.
const Account: FC = () => {
  return (
    <div className={scss.Account}>
      <ProfileHero />
      <Columns
        aside={
          <>
            <ProfileLinks />
            <Section title="Аккаунт" phoneBare>
              {/* An admin's switch, then titles and buttons only: what each one does is said in its dialog. */}
              <ShowcaseSetting />
              <SettingRow inline title="Пароль">
                <PasswordForm />
              </SettingRow>
              <SettingRow inline title="Выход">
                <LogoutButton />
              </SettingRow>
              <DeleteAccount />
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
