"use client";

import { type FC, useState } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { useUsersRead } from "@/src/api/generated/endpoints/users/users";
import { UserDetailStatus } from "@/src/api/generated/models";
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import facts from "@/src/components/projects-sections/ProjectView.module.scss";
import { displayName } from "@/src/lib/people";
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

  const back = <BackLink href="/admin/users">Пользователи</BackLink>;
  if (user.isPending) return (<>{back}<FormSkeleton rows={4} /></>);
  if (user.isError) {
    return (
      <>
        {back}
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
  // Until GET me/ answers it's unknown whose account this is: the block and
  // delete buttons wait, so the admin never sees them on their own page.
  const self = me.data?.id === id;

  return (
    <>
      {back}
      <PageHeader title={displayName(data)} description={data.is_active === false ? "Аккаунт заблокирован" : undefined} />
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
        <dl className={facts.facts}>
          <div>
            <dt>Логин</dt>
            <dd>{data.username}</dd>
          </div>
          <div>
            <dt>Имя</dt>
            <dd>{name || "—"}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{data.email || "—"}</dd>
          </div>
          <div>
            <dt>Роль</dt>
            <dd>{choiceLabel(choices.data?.roles, data.role) || "—"}</dd>
          </div>
          <div>
            <dt>Профиль</dt>
            <dd>{data.status === UserDetailStatus.Active ? "Заполнен" : "Не заполнен"}</dd>
          </div>
          {data.created_at && (
            <div>
              <dt>Создан</dt>
              <dd>{formatDay(data.created_at)}</dd>
            </div>
          )}
        </dl>
        {data.id !== undefined && (
          <Dialog open={editing} title="Аккаунт" onClose={() => setEditing(false)}>
            <UserAccountForm user={{ ...data, id: data.id }} self={self} onDone={() => setEditing(false)} />
            {/* Until GET me/ answers it's unknown whose account this is. */}
            {me.data && !self && <UserDelete id={data.id} />}
          </Dialog>
        )}
      </Section>
      {self ? (
        <Section title="Это вы">
          <p className={form.hint}>
            Пароль и профиль меняются в <Link href="/account">кабинете</Link>. Заблокировать или удалить свой аккаунт
            отсюда нельзя.
          </p>
        </Section>
      ) : (
        me.data && data.id !== undefined && <UserAccess user={{ ...data, id: data.id }} />
      )}
    </>
  );
};

export default UserView;
