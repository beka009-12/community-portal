"use client";

import { type FC, useState } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { useUsersRead } from "@/src/api/generated/endpoints/users/users";
import { UserDetailRole, UserDetailStatus } from "@/src/api/generated/models";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { Columns } from "@/src/components/portal/Columns";
import Facts from "@/src/components/portal/Facts";
import { IdentityCard } from "@/src/components/portal/Hero";
import Tag from "@/src/components/portal/Tag";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import { displayName, initials } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";
import UserAccess from "./UserAccess";
import UserAccountForm from "./UserAccountForm";
import UserDelete from "./UserDelete";

interface IUserViewProps {
  id: number;
}

const UserView: FC<IUserViewProps> = ({ id }) => {
  const user = useUsersRead(id);
  const me = useMeRead();
  const choices = useChoices();
  const [editing, setEditing] = useState(false);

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
  const admin = data.role === UserDetailRole.Admin;
  // The API's rule: a filled-in member is on the showcase; an admin never is.
  const listed = !admin && data.status === UserDetailStatus.Active;
  // Until GET me/ answers it's unknown whose account this is: the block and
  // delete buttons wait, so the admin never sees them on their own page.
  const self = me.data?.id === id;

  const aside = self ? (
    <Section title="Это вы">
      <p className={form.hint}>
        Пароль и профиль меняются в <Link href="/account/profile">кабинете</Link>. Заблокировать или удалить свой аккаунт
        отсюда нельзя.
      </p>
    </Section>
  ) : (
    me.data && data.id !== undefined && <UserAccess user={{ ...data, id: data.id }} />
  );

  return (
    <>
      <PortalHeader area="admin" title={displayName(data)} back={back} />
      <Columns aside={aside}>
        <IdentityCard
          shape="avatar"
          image={null}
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
          note={
            blocked
              ? "Войти не может. Профиль, команды и проекты сохранены."
              : admin
                ? "Аккаунты администраторов на витрине не показываются."
                : listed
                  ? "Виден на витрине и в поиске тимлидов."
                  : "Появится на витрине, когда заполнит имя, «о себе» или навыки."
          }
        />
        <Section
          title="Аккаунт"
          description="Профиль, резюме и витрину участник заполняет сам в кабинете."
          action={
            data.id !== undefined && (
              <button type="button" className={`${form.smallButton} ${form.smallText}`} onClick={() => setEditing(true)}>
                <PencilIcon />
                Изменить
              </button>
            )
          }
        >
          <Facts
            facts={[
              { label: "Логин", value: data.username },
              { label: "Имя", value: name || "Не указано" },
              { label: "Email", value: data.email ? <a href={`mailto:${data.email}`}>{data.email}</a> : "Не указан" },
              { label: "Роль", value: choiceLabel(choices.data?.roles, data.role) || "Не указана" },
              ...(data.created_at ? [{ label: "Создан", value: formatDay(data.created_at) }] : []),
            ]}
          />
          {data.id !== undefined && (
            <Dialog open={editing} title="Аккаунт" onClose={() => setEditing(false)}>
              <UserAccountForm user={{ ...data, id: data.id }} self={self} onDone={() => setEditing(false)} />
              {/* Until GET me/ answers it's unknown whose account this is. */}
              {me.data && !self && <UserDelete id={data.id} />}
            </Dialog>
          )}
        </Section>
      </Columns>
    </>
  );
};

export default UserView;
