"use client";

import { type FC, type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { toFormFailure, type FormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMePartialUpdate, useMeRead } from "@/src/api/generated/endpoints/me/me";
import { type Me, MePosition } from "@/src/api/generated/models";
import Section from "@/src/components/dashboard/Section";
import { PROFILE_FIELDS, parseProfile, type ProfileValues } from "@/src/lib/validation/account";
import Field from "@/src/ui/form/Field";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import scss from "./ProfileForm.module.scss";

type ProfileField = keyof ProfileValues;

const NO_ERRORS: FormFailure = { fieldErrors: {} };

const initialValue = (me: Me, name: ProfileField): string => me[name] ?? "";

interface IProfileFieldsProps {
  me: Me;
}

const ProfileFields: FC<IProfileFieldsProps> = ({ me }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const choices = useChoices();
  const update = useMePartialUpdate();
  const [failure, setFailure] = useState<FormFailure>(NO_ERRORS);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // The cursor goes to the first field that needs fixing.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failure]);

  // Reloading or closing the tab with unsaved edits asks first. (Next has
  // no hook for in-app navigation; the sticky bar is the cue there.)
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const pending = update.isPending;
  const errors = pending ? {} : failure.fieldErrors;
  const control = (name: ProfileField) => ({
    id: `profile-${name}`,
    name,
    defaultValue: initialValue(me, name),
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `profile-${name}-error` : undefined,
  });

  const handleInput = () => {
    setDirty(true);
    setSaved(false);
  };

  // Back to the last saved values: after a save React has moved the
  // inputs' defaults there.
  const handleReset = () => {
    formRef.current?.reset();
    setDirty(false);
    setFailure(NO_ERRORS);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseProfile(new FormData(event.currentTarget));
    if (!parsed.success) {
      setFailure({ fieldErrors: parsed.fieldErrors });
      return;
    }
    setFailure(NO_ERRORS);
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await update.mutateAsync({ data: parsed.data }));
      setDirty(false);
      setSaved(true);
      // The sidebar shows the name and is rendered on the server.
      router.refresh();
    } catch (error) {
      setFailure(toFormFailure(error, PROFILE_FIELDS));
    }
  };

  const status = pending ? "Сохраняем…" : dirty ? "Есть несохранённые изменения" : saved ? "Сохранено" : "";

  return (
    <form ref={formRef} className={scss.ProfileForm} onSubmit={handleSubmit} onInput={handleInput} noValidate>
      <Section title="Основное" description="Так вас увидят клиенты на витрине.">
        <div className={form.grid}>
          <Field label="Имя" htmlFor="profile-first_name" required error={errors.first_name}>
            <input {...control("first_name")} autoComplete="given-name" />
          </Field>
          <Field label="Фамилия" htmlFor="profile-last_name" required error={errors.last_name}>
            <input {...control("last_name")} autoComplete="family-name" />
          </Field>
          <Field label="Направление" htmlFor="profile-position" required error={errors.position}>
            <span className={form.select}>
              <select {...control("position")}>
                {!me.position && (
                  <option value="" disabled>
                    Выберите направление
                  </option>
                )}
                {Object.values(MePosition).map((value) => (
                  <option key={value} value={value}>
                    {choiceLabel(choices.data?.positions, value)}
                  </option>
                ))}
              </select>
            </span>
          </Field>
          <Field label="Email" htmlFor="profile-email" error={errors.email}>
            <input {...control("email")} type="email" autoComplete="email" spellCheck={false} />
          </Field>
        </div>
      </Section>

      <Section title="О себе" description="По навыкам вас находят в поиске на витрине.">
        <div className={form.stack}>
          <Field label="Навыки" htmlFor="profile-skills" error={errors.skills} hint="Через запятую: React, TypeScript, Figma">
            <input {...control("skills")} />
          </Field>
          <Field label="О себе" htmlFor="profile-bio" error={errors.bio} hint="Пара предложений: чем занимаетесь и что любите делать">
            <textarea {...control("bio")} rows={5} />
          </Field>
        </div>
      </Section>

      <Section title="Ссылки" description="Необязательно. Пустые ссылки на витрине не показываются.">
        <div className={form.grid}>
          <Field label="GitHub" htmlFor="profile-github" error={errors.github}>
            <input {...control("github")} type="url" placeholder="https://github.com/…" spellCheck={false} />
          </Field>
          <Field label="LinkedIn" htmlFor="profile-linkedin" error={errors.linkedin}>
            <input {...control("linkedin")} type="url" placeholder="https://linkedin.com/in/…" spellCheck={false} />
          </Field>
          <Field label="Портфолио" htmlFor="profile-portfolio" error={errors.portfolio} full>
            <input {...control("portfolio")} type="url" placeholder="https://…" spellCheck={false} />
          </Field>
        </div>
      </Section>

      {/* Sticks to the bottom of the screen while there's something to save. */}
      <div className={`${scss.saveBar} ${dirty || pending ? scss.saveBarActive : ""}`}>
        {failure.message && !pending && (
          <p role="alert" className={form.alert}>
            {failure.message}
          </p>
        )}
        <p role="status" className={saved && !dirty ? form.saved : scss.status}>
          {status}
        </p>
        {/* Only while there's something to save: a clean form has no button. */}
        {(dirty || pending) && (
          <div className={scss.saveActions}>
            {!pending && (
              <button type="button" className={`${form.button} ${form.buttonGhost}`} onClick={handleReset}>
                Отменить
              </button>
            )}
            <button type="submit" className={form.button} disabled={pending} aria-busy={pending}>
              Сохранить
            </button>
          </div>
        )}
      </div>
    </form>
  );
};

const ProfileForm: FC = () => {
  const me = useMeRead();
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;
  if (me.isPending) {
    return (
      <Section title="Основное" description="Так вас увидят клиенты на витрине.">
        <FormSkeleton rows={4} />
      </Section>
    );
  }
  return <ProfileFields me={me.data} />;
};

export default ProfileForm;
