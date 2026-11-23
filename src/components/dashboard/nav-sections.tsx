import type { ReactNode } from "react";
import {
  BellIcon,
  MembersIcon,
  OverviewIcon,
  ProfileIcon,
  ProjectsIcon,
  RequestsIcon,
  ResumeIcon,
  SettingsIcon,
  TasksIcon,
  TeamsIcon,
} from "@/src/ui/icons";

export type DashboardArea = "account" | "admin";

export interface DashboardLink {
  href: string;
  label: string;
  icon: ReactNode;
  // A live number the badge fetches itself (see PortalRail).
  badge?: "new-requests" | "unread-notifications";
}

// The phone frame: four sections in the bottom menu (the fifth cell opens
// the rest), and one counted link in the top bar beside the avatar.
export interface DashboardPhoneNav {
  tabs: DashboardLink[];
  menu: DashboardLink[];
  corner: DashboardLink;
}

export interface DashboardSection {
  label: string;
  homeHref: string;
  navLabel: string;
  links: DashboardLink[];
  phone: DashboardPhoneNav;
}

// One frame, two menus: what a member works with, and what the admin manages.
export const NAV_SECTIONS: Record<DashboardArea, DashboardSection> = {
  account: {
    label: "кабинет",
    homeHref: "/account",
    navLabel: "Разделы кабинета",
    links: [
      { href: "/account", label: "Главная", icon: <OverviewIcon /> },
      { href: "/account/tasks", label: "Мои задачи", icon: <TasksIcon /> },
      { href: "/account/projects", label: "Мои проекты", icon: <ProjectsIcon /> },
      { href: "/account/teams", label: "Мои команды", icon: <TeamsIcon /> },
      { href: "/account/notifications", label: "Уведомления", icon: <BellIcon />, badge: "unread-notifications" },
      { href: "/account/resume", label: "Резюме", icon: <ResumeIcon /> },
      { href: "/account/profile", label: "Профиль", icon: <ProfileIcon /> },
      { href: "/account/settings", label: "Настройки", icon: <SettingsIcon /> },
    ],
    phone: {
      tabs: [
        { href: "/account", label: "Главная", icon: <OverviewIcon /> },
        { href: "/account/tasks", label: "Задачи", icon: <TasksIcon /> },
        { href: "/account/projects", label: "Проекты", icon: <ProjectsIcon /> },
        { href: "/account/teams", label: "Команды", icon: <TeamsIcon /> },
      ],
      menu: [
        { href: "/account/resume", label: "Резюме", icon: <ResumeIcon /> },
        { href: "/account/settings", label: "Настройки", icon: <SettingsIcon /> },
      ],
      corner: { href: "/account/notifications", label: "Уведомления", icon: <BellIcon />, badge: "unread-notifications" },
    },
  },
  admin: {
    label: "админка",
    homeHref: "/admin",
    navLabel: "Разделы админки",
    links: [
      { href: "/admin", label: "Главная", icon: <OverviewIcon /> },
      { href: "/admin/users", label: "Участники", icon: <MembersIcon /> },
      { href: "/admin/teams", label: "Команды", icon: <TeamsIcon /> },
      { href: "/admin/projects", label: "Проекты", icon: <ProjectsIcon /> },
      { href: "/admin/requests", label: "Заявки", icon: <RequestsIcon />, badge: "new-requests" },
      { href: "/admin/settings", label: "Настройки", icon: <SettingsIcon /> },
    ],
    phone: {
      tabs: [
        { href: "/admin", label: "Главная", icon: <OverviewIcon /> },
        { href: "/admin/users", label: "Участники", icon: <MembersIcon /> },
        { href: "/admin/teams", label: "Команды", icon: <TeamsIcon /> },
        { href: "/admin/projects", label: "Проекты", icon: <ProjectsIcon /> },
      ],
      menu: [{ href: "/admin/settings", label: "Настройки", icon: <SettingsIcon /> }],
      corner: { href: "/admin/requests", label: "Заявки", icon: <RequestsIcon />, badge: "new-requests" },
    },
  },
};
