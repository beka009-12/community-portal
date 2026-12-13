"use client";

import { type FC, type ReactNode, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMePartialUpdate, useMeRead } from "@/src/api/generated/endpoints/me/me";
import type { Me } from "@/src/api/generated/models";
import Section from "@/src/components/dashboard/Section";
import { linkLabel } from "@/src/lib/links";
import { parseLink, type ProfileLink } from "@/src/lib/validation/account";
import Dialog from "@/src/ui/Dialog";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import form from "@/src/ui/form/form.module.scss";
import { GitHubLogo, GlobeIcon, LinkedInLogo, PencilIcon, PlusIcon } from "@/src/ui/icons";
import scss from "./ProfileLinks.module.scss";

interface ISite {
  key: ProfileLink;
  name: string;
  logo: ReactNode;
  placeholder: string;
  hint: string;
}

const SITES: readonly ISite[] = [
  {
    key: "github",
    name: "GitHub",
    logo: <GitHubLogo />,
    placeholder: "github.com/имя",
    hint: "Хватит имени профиля: beka",
  },
  {
    key: "linkedin",
    name: "LinkedIn",
    logo: <LinkedInLogo />,
    placeholder: "linkedin.com/in/имя",
    hint: "Хватит имени из адреса профиля",
  },
  {
    key: "portfolio",
    name: "Портфолио",
    logo: <GlobeIcon />,
    placeholder: "behance.net/имя или свой сайт",
    hint: "Behance, Dribbble, свой сайт: https:// можно не писать",
  },
];

const CLEARED: Record<ProfileLink, Partial<Me>> = {
  github: { github: null },
  linkedin: { linkedin: null },
  portfolio: { portfolio: null },
};

interface ILinkFormProps {
  site: ISite;
  value: string | null;
  onDone: () => void;
}

const LinkForm: FC<ILinkFormProps> = ({ site, value, onDone }) => {
  const queryClient = useQueryClient();
  const update = useMePartialUpdate();
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const { ref, handleSubmit, pending, errors, message, control } = useDialogForm({
    fields: [site.key],
    parse: (formData: FormData) => parseLink(site.key, formData),
    save: (data: Partial<Me>) => update.mutateAsync({ data }),
    onDone,
  });

  // Gone from the showcase card at once; adding it back is one more visit here.
  const handleRemove = async () => {
    setRemoving(true);
    setRemoveError(null);
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await update.mutateAsync({ data: CLEARED[site.key] }));
      onDone();
    } catch (failure) {
      setRemoveError(toFormFailure(failure, []).message ?? "Не удалось убрать ссылку. Попробуйте ещё раз.");
      setRemoving(false);
    }
  };

  const field = control(site.key);

  return (
    <form ref={ref} className={form.stack} onSubmit={handleSubmit} noValidate>
      <Field label="Ссылка" htmlFor={field.id} error={errors[site.key]} hint={site.hint}>
        <input
          {...field}
          defaultValue={value ?? ""}
          placeholder={site.placeholder}
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          autoFocus
        />
      </Field>
      <div className={scss.actions}>
        {value && (
          <button
            type="button"
            className={`${form.button} ${form.buttonGhost}`}
            disabled={pending || removing}
            aria-busy={removing}
            onClick={() => void handleRemove()}
          >
            {removing ? "Убираем…" : "Убрать ссылку"}
          </button>
        )}
        <FormActions submitLabel="Сохранить" pending={pending} error={message ?? removeError ?? undefined} />
      </div>
    </form>
  );
};

interface ILinkRowsProps {
  me: Me;
}

const LinkRows: FC<ILinkRowsProps> = ({ me }) => {
  const [editing, setEditing] = useState<ISite | null>(null);

  return (
    <>
      <ul className={scss.rows}>
        {SITES.map((site) => {
          const value = me[site.key] ?? null;
          return (
            <li key={site.key}>
              <button
                type="button"
                className={scss.row}
                data-empty={!value || undefined}
                onClick={() => setEditing(site)}
                aria-label={value ? `${site.name}: ${linkLabel(value)}. Изменить` : `${site.name}: добавить ссылку`}
              >
                <span className={scss.logo} data-site={site.key}>
                  {site.logo}
                </span>
                <span className={scss.text}>
                  <span className={scss.name}>{site.name}</span>
                  <span className={scss.value}>{value ? linkLabel(value) : "Добавить ссылку"}</span>
                </span>
                <span className={scss.action} aria-hidden="true">
                  {value ? <PencilIcon /> : <PlusIcon />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Dialog open={editing !== null} title={editing?.name ?? ""} onClose={() => setEditing(null)}>
        {editing && <LinkForm site={editing} value={me[editing.key] ?? null} onDone={() => setEditing(null)} />}
      </Dialog>
    </>
  );
};

// GitHub, LinkedIn and a portfolio as the showcase card shows them: a
// logo each, filled in one at a time instead of three empty fields.
const ProfileLinks: FC = () => {
  const me = useMeRead();

  return (
    <Section title="Ссылки" description="Клиенты переходят по ним с вашей карточки. Пустые не показываются." phoneBare>
      {me.isPending ? (
        <FormSkeleton rows={3} />
      ) : me.isError ? (
        <LoadError onRetry={() => void me.refetch()} />
      ) : (
        <LinkRows me={me.data} />
      )}
    </Section>
  );
};

export default ProfileLinks;
