"use client";

import type { FC } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { useMembersRead } from "@/src/api/generated/endpoints/members/members";
import { useUsersRead } from "@/src/api/generated/endpoints/users/users";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { Columns } from "@/src/components/portal/Columns";
import Facts from "@/src/components/portal/Facts";
import { IdentityCard } from "@/src/components/portal/Hero";
import Tag from "@/src/components/portal/Tag";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import { displayName, initials } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
import { type ShowcaseState, showcaseState } from "@/src/lib/showcase";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import UserActions from "./user-actions";
import { MemberAbout, MemberResume, MemberWork } from "./user-profile";

const SHOWCASE_NOTES: Record<ShowcaseState, string> = {
  live: "Виден на витрине и в поиске тимлидов.",
  incomplete: "Появится на витрине, когда заполнит имя, «о себе» или навыки.",
  hidden: "Скрыт с витрины. Показ администратор включает сам в своём профиле.",
};

interface IUserViewProps {
  id: number;
}

const UserView: FC<IUserViewProps> = ({ id }) => {
  const user = useUsersRead(id);
  const me = useMeRead();
  const member = useMembersRead(id);
  const choices = useChoices();

  const back = { href: "/admin/users", label: "Участники" };
  if (user.isPending) return (<><PortalHeader area="admin" title="Участник" back={back} /><FormSkeleton rows={4} /></>);
  if (user.isError) {
    return (
      <>
        <PortalHeader area="admin" title="Участник" back={back} />
        {isNotFound(user.error) ? (
          <Missing text="Такого пользователя нет: возможно, его удалили." backHref="/admin/users" backLabel="К списку" />
        ) : (
          <LoadError onRetry={() => void user.refetch()} />
        )}
      </>
    );
  }

  const data = user.data;
  const name = `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim();
  const blocked = data.is_active === false;
  const showcase = showcaseState(data);
  const listed = showcase === "live";
  // Until GET me/ answers it's unknown whose account this is: the menu
  // waits, so the admin never sees it on their own page.
  const self = me.data?.id === id;

  // The API gives the profile and resume only of someone on the showcase:
  // for anyone else members/{id}/ answers 404.
  const profile = () => {
    if (member.isPending) return <FormSkeleton rows={3} />;
    if (member.isError) {
      return isNotFound(member.error) ? (
        <Section title="Профиль">
          <p className={form.hint}>
            {listed
              ? "Профиль не загрузился. Обновите страницу."
              : "Профиль и резюме видны здесь, только когда участник на витрине. Сейчас его там нет."}
          </p>
        </Section>
      ) : (
        <LoadError onRetry={() => void member.refetch()} />
      );
    }
    return (
      <>
        <MemberAbout member={member.data} />
        <MemberResume member={member.data} />
      </>
    );
  };

  const aside = (
    <>
      <Section title="Аккаунт">
        <Facts
          facts={[
            { label: "Логин", value: data.username },
            { label: "Имя", value: name || "Не указано" },
            { label: "Email", value: data.email ? <a href={`mailto:${data.email}`}>{data.email}</a> : "Не указан" },
            { label: "Роль", value: choiceLabel(choices.data?.roles, data.role) || "Не указана" },
            ...(data.created_at ? [{ label: "Создан", value: formatDay(data.created_at) }] : []),
          ]}
        />
      </Section>
      {member.data && <MemberWork member={member.data} />}
      {self && (
        <Section title="Это вы">
          <p className={form.hint}>
            Пароль и профиль меняются в <Link href="/account/profile">кабинете</Link>. Заблокировать или удалить свой
            аккаунт отсюда нельзя.
          </p>
        </Section>
      )}
    </>
  );

  return (
    <>
      <PortalHeader area="admin" title={displayName(data)} back={back} />
      <Columns aside={aside}>
        <IdentityCard
          shape="avatar"
          image={data.avatar}
          fallback={initials(data)}
          tags={
            <>
              {data.role && <Tag text={choiceLabel(choices.data?.roles, data.role)} tone="quiet" />}
              <Tag text={listed ? "На витрине" : "Не на витрине"} tone={listed ? "accent" : "quiet"} />
              {blocked && <Tag text="Заблокирован" tone="danger" />}
            </>
          }
          title={`@${data.username}`}
          body={null}
          note={blocked ? "Войти не может. Профиль, команды и проекты сохранены." : SHOWCASE_NOTES[showcase]}
          menu={!self && me.data && data.id !== undefined && <UserActions user={{ ...data, id: data.id }} />}
        />
        {profile()}
      </Columns>
    </>
  );
};

export default UserView;
