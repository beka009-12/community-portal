"use client";

import type { FC, ReactNode } from "react";
import Link from "next/link";
import { choiceLabel, positionLabels, useChoices } from "@/src/api/choices";
import type { MemberDetail } from "@/src/api/generated/models";
import LanguageFlag from "@/src/components/resume-sections/LanguageFlag";
import Section from "@/src/components/dashboard/Section";
import { RowAvatar } from "@/src/components/portal/PortalRows";
import Tag from "@/src/components/portal/Tag";
import kit from "@/src/components/portal/Kit.module.scss";
import { linkLabel } from "@/src/lib/links";
import { mediaUrl } from "@/src/lib/media";
import { formatDay, formatWorkPeriod, formatYears, newestFirst, workDuration } from "@/src/lib/resume-format";
import { parseSkills } from "@/src/lib/skills";
import { GitHubLogo, GlobeIcon, LinkedInLogo, ResumeIcon } from "@/src/ui/icons";
import scss from "./user-profile.module.scss";

interface IMemberProps {
  member: MemberDetail;
}

interface IFieldProps {
  label: string;
  children: ReactNode;
}

const Field: FC<IFieldProps> = ({ label, children }) => (
  <div className={scss.field}>
    <h3 className={scss.label}>{label}</h3>
    {children}
  </div>
);

interface ILink {
  key: string;
  href: string;
  label: string;
  icon: ReactNode;
}

interface IEntry {
  key: number | string;
  title: string;
  place: string;
  period: string;
  text?: string;
}

// Work and education read like lines of a CV, newest first.
const Entries: FC<{ entries: IEntry[] }> = ({ entries }) => (
  <ol className={scss.entries}>
    {entries.map((entry) => (
      <li key={entry.key} className={scss.entry}>
        <b>{entry.title}</b>
        <span className={scss.place}>{entry.place}</span>
        <span className={scss.period}>{entry.period}</span>
        {entry.text && <p className={scss.text}>{entry.text}</p>}
      </li>
    ))}
  </ol>
);

// What the member wrote about themselves: direction, about, skills, links.
export const MemberAbout: FC<IMemberProps> = ({ member }) => {
  const choices = useChoices();
  const positions = positionLabels(choices.data?.positions, member);
  const skills = parseSkills(member.skills);
  const resume = mediaUrl(member.resume);
  const links: (ILink | null)[] = [
    member.github ? { key: "github", href: member.github, label: linkLabel(member.github), icon: <GitHubLogo /> } : null,
    member.linkedin ? { key: "linkedin", href: member.linkedin, label: linkLabel(member.linkedin), icon: <LinkedInLogo /> } : null,
    member.portfolio ? { key: "portfolio", href: member.portfolio, label: linkLabel(member.portfolio), icon: <GlobeIcon /> } : null,
    resume ? { key: "resume", href: resume, label: "Резюме, PDF", icon: <ResumeIcon /> } : null,
  ];
  const shown = links.filter((link): link is ILink => link !== null);

  return (
    <Section title="Профиль">
      <Field label="Направление">
        <p className={positions ? scss.value : scss.none}>{positions || "Не выбрано"}</p>
      </Field>
      <Field label="О себе">
        <p className={member.bio?.trim() ? scss.bio : scss.none}>{member.bio?.trim() || "Не заполнено"}</p>
      </Field>
      <Field label="Навыки">
        {skills.length > 0 ? (
          <ul className={scss.tags}>
            {skills.map((skill) => (
              <li key={skill}>
                <Tag text={skill} tone="quiet" />
              </li>
            ))}
          </ul>
        ) : (
          <p className={scss.none}>Не указаны</p>
        )}
      </Field>
      {shown.length > 0 && (
        <Field label="Ссылки">
          <ul className={scss.links}>
            {shown.map((link) => (
              <li key={link.key}>
                <a href={link.href} target="_blank" rel="noreferrer" className={scss.link}>
                  {link.icon}
                  <span>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </Field>
      )}
    </Section>
  );
};

// The resume: only the parts the member has filled in.
export const MemberResume: FC<IMemberProps> = ({ member }) => {
  const choices = useChoices();
  const work = newestFirst(member.work ?? [], (row) => row.start_date);
  const education = newestFirst(member.education ?? [], (row) => row.start_year);
  const languages = member.languages ?? [];
  const certificates = newestFirst(member.certificates ?? [], (row) => row.issue_date);

  return (
    <>
      {work.length > 0 && (
        <Section title="Опыт работы">
          <Entries
            entries={work.map((row) => {
              const format = choiceLabel(choices.data?.working_formats, row.working_format);
              const duration = workDuration(row.start_date, row.end_date);
              return {
                key: row.id ?? row.start_date,
                title: row.position,
                place: [row.company, format].filter(Boolean).join(" · "),
                period: `${formatWorkPeriod(row.start_date, row.end_date)}${duration ? ` (${duration})` : ""}`,
                text: row.achievements,
              };
            })}
          />
        </Section>
      )}
      {education.length > 0 && (
        <Section title="Образование">
          <Entries
            entries={education.map((row) => ({
              key: row.id ?? row.start_year,
              title: row.specialization,
              place: row.institution,
              period: formatYears(row.start_year, row.end_year, row.studying_now),
              text: row.description,
            }))}
          />
        </Section>
      )}
      {languages.length > 0 && (
        <Section title="Языки">
          <ul className={scss.languages}>
            {languages.map((row) => (
              <li key={row.id ?? row.name} className={scss.language}>
                <LanguageFlag name={row.name} />
                <span>
                  <b>{row.name}</b>
                  <small>{choiceLabel(choices.data?.language_levels, row.level)}</small>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {certificates.length > 0 && (
        <Section title="Сертификаты">
          <Entries
            entries={certificates.map((row) => ({
              key: row.id ?? row.title,
              title: row.title,
              place: row.organization,
              period: formatDay(row.issue_date),
              text: row.description,
            }))}
          />
        </Section>
      )}
    </>
  );
};

// Where the member works: teams and projects, each opening its admin page.
export const MemberWork: FC<IMemberProps> = ({ member }) => {
  const choices = useChoices();
  const groups = [
    { title: "Команды", base: "/admin/teams", rows: member.teams ?? [] },
    { title: "Проекты", base: "/admin/projects", rows: member.projects ?? [] },
  ];

  return (
    <>
      {groups.map((group) => (
        <Section key={group.title} title={group.title}>
          {group.rows.length === 0 ? (
            <p className={scss.none}>Нет</p>
          ) : (
            <ul className={kit.teams}>
              {group.rows.map((row) => (
                <li key={row.id}>
                  <Link href={`${group.base}/${row.id}`} className={`${kit.named} ${kit.team}`}>
                    <RowAvatar image={row.image} fallback={row.name.charAt(0).toUpperCase()} square />
                    <span>
                      <b>{row.name}</b>
                      {row.role && <small>{choiceLabel(choices.data?.member_roles, row.role)}</small>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      ))}
    </>
  );
};
