"use client";

import {
  type FC,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { DashboardArea } from "@/src/components/dashboard/nav-sections";
import { type Corner, cornerAt, DEFAULT_CORNER, parseCorner } from "@/src/lib/snap-corner";
import { useHydrated } from "@/src/lib/use-hydrated";
import { AdminIcon, CheckIcon, ProfileIcon, SwapIcon } from "@/src/ui/icons";
import scss from "./AreaSwitcher.module.scss";

const STORAGE_KEY = "mc-switcher-corner";
// A press that moves less than this is a tap, not a drag.
const DRAG_THRESHOLD = 6;

const AREAS: { area: DashboardArea; href: string; label: string; Icon: FC }[] = [
  { area: "admin", href: "/admin", label: "Админка", Icon: AdminIcon },
  { area: "account", href: "/account", label: "Мой кабинет", Icon: ProfileIcon },
];

const NOW_IN: Record<DashboardArea, string> = { admin: "админка", account: "кабинет" };

const readCorner = (): Corner => {
  try {
    return parseCorner(localStorage.getItem(STORAGE_KEY));
  } catch {
    // On the server, or storage is blocked: the default corner.
    return DEFAULT_CORNER;
  }
};

const saveCorner = (corner: Corner) => {
  try {
    localStorage.setItem(STORAGE_KEY, corner);
  } catch {
    // Storage is blocked: the corner holds until the page reloads.
  }
};

interface IAreaSwitcherProps {
  area: DashboardArea;
}

interface IPoint {
  x: number;
  y: number;
}

// The admin's way between the admin and their cabinet on a phone (below
// $nav, where there's no rail): a round button over the page, like a
// devtools toggle. A tap opens the choice; a drag moves it, and it sticks
// to the nearest corner, remembered in this browser. Rendered into <body>,
// since the rail it comes with is hidden on a phone.
const AreaSwitcher: FC<IAreaSwitcherProps> = ({ area }) => {
  const hydrated = useHydrated();
  const [corner, setCorner] = useState<Corner>(readCorner);
  const [open, setOpen] = useState(false);
  // How far the button follows the pointer, while dragged.
  const [offset, setOffset] = useState<IPoint | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const press = useRef<IPoint | null>(null);
  const dragged = useRef(false);
  // Where the button was let go, to slide from there into its corner.
  const dropAt = useRef<DOMRect | null>(null);
  const menuId = useId();

  // Slides from the drop point into the corner it now rests in.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const from = dropAt.current;
    if (!root || !from) return;
    dropAt.current = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = root.getBoundingClientRect();
    root.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "translate(0, 0)" }],
      { duration: 300, easing: "cubic-bezier(0.2, 0, 0, 1)" },
    );
  }, [corner, offset]);

  // A tap elsewhere or Esc closes the choice; Esc puts focus back on the button.
  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    press.current = { x: event.clientX, y: event.clientY };
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const start = press.current;
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!dragged.current && Math.hypot(x, y) < DRAG_THRESHOLD) return;
    dragged.current = true;
    setOpen(false);
    setOffset({ x, y });
  };

  const handlePointerUp = () => {
    press.current = null;
    const root = rootRef.current;
    if (!dragged.current || !root) return;
    const box = root.getBoundingClientRect();
    const next = cornerAt(box.left + box.width / 2, box.top + box.height / 2, window.innerWidth, window.innerHeight);
    dropAt.current = box;
    setCorner(next);
    setOffset(null);
    saveCorner(next);
  };

  const handlePointerCancel = () => {
    press.current = null;
    setOffset(null);
  };

  // The click that ends a drag isn't a tap.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (dragged.current) {
      dragged.current = false;
      event.preventDefault();
      return;
    }
    setOpen((value) => !value);
  };

  if (!hydrated) return null;

  return createPortal(
    <div
      ref={rootRef}
      className={`${scss.switcher} ${offset ? scss.dragging : ""}`}
      data-corner={corner}
      style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined}
    >
      {open && (
        <ul id={menuId} className={scss.menu} aria-label="Разделы">
          {AREAS.map(({ area: target, href, label, Icon }) => {
            const current = target === area;
            return (
              <li key={target}>
                <Link
                  href={href}
                  className={scss.option}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <Icon />
                  <span className={scss.optionLabel}>{label}</span>
                  {current && <CheckIcon />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <button
        ref={buttonRef}
        type="button"
        className={scss.button}
        aria-label={`Сменить раздел: сейчас ${NOW_IN[area]}`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClick={handleClick}
      >
        <SwapIcon />
      </button>
    </div>,
    document.body,
  );
};

export default AreaSwitcher;
