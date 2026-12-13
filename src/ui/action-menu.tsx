"use client";

import { type FC, type KeyboardEvent, type ToggleEvent, useEffect, useId, useRef, useState } from "react";
import { DotsIcon } from "./icons";
import scss from "./action-menu.module.scss";

export interface IActionMenuItem {
  key: string;
  label: string;
  // Red: deleting and the like.
  danger?: boolean;
  onSelect: () => void;
}

interface IActionMenuProps {
  // The button has only the dots: this names it.
  label: string;
  items: IActionMenuItem[];
}

const GAP = 6;
const EDGE = 16;

// Three dots that open a short list of actions, each usually a dialog. A
// popover like Select's: in the top layer, closed by Esc, a click outside,
// a scroll or a resize.
const ActionMenu: FC<IActionMenuProps> = ({ label, items }) => {
  const ownId = useId();
  const triggerId = `${ownId}-trigger`;
  const menuId = `${ownId}-menu`;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    const hide = () => panelRef.current?.hidePopover();
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [open]);

  // Under the dots, its right edge on theirs, so it stays on the screen.
  const place = () => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;
    const rect = trigger.getBoundingClientRect();
    panel.style.top = `${rect.bottom + GAP}px`;
    panel.style.right = `${Math.max(EDGE, window.innerWidth - rect.right)}px`;
    panel.style.maxWidth = `${window.innerWidth - EDGE * 2}px`;
  };

  const focusItem = (index: number) => itemRefs.current[index]?.focus();

  const handleToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const opened = event.newState === "open";
    setOpen(opened);
    if (opened) focusItem(0);
  };

  const close = () => {
    panelRef.current?.hidePopover();
    triggerRef.current?.focus();
  };

  const select = (item: IActionMenuItem) => {
    panelRef.current?.hidePopover();
    item.onSelect();
  };

  const handleTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      panelRef.current?.showPopover();
    }
  };

  const handleItemKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      focusItem(moves[event.key]);
    } else if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      close();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={scss.trigger}
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        onKeyDown={handleTriggerKey}
      >
        <DotsIcon />
      </button>
      <div
        ref={panelRef}
        id={menuId}
        popover="auto"
        role="menu"
        aria-labelledby={triggerId}
        className={scss.panel}
        onBeforeToggle={(event) => {
          if (event.newState === "open") place();
        }}
        onToggle={handleToggle}
      >
        {items.map((item, index) => (
          <button
            key={item.key}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={`${scss.item} ${item.danger ? scss.danger : ""}`}
            onClick={() => select(item)}
            onKeyDown={(event) => handleItemKey(event, index)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
};

export default ActionMenu;
