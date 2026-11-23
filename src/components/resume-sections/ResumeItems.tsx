"use client";

import type { FC, ReactNode } from "react";
import Image from "next/image";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon, PlusIcon } from "@/src/ui/icons";
import scss from "./ResumeItems.module.scss";

interface IAddProps {
  addLabel: string;
  onAdd: () => void;
}

const AddRow: FC<IAddProps> = ({ addLabel, onAdd }) => (
  <button type="button" className={form.addRow} onClick={onAdd}>
    <PlusIcon />
    {addLabel}
  </button>
);

export interface ITimelineEvent {
  key: number | string;
  title: string;
  place: string;
  tag?: string;
  period: string;
  // How long it lasted, next to the period: "1 год 3 месяца".
  duration?: string;
  text?: string;
  onEdit: () => void;
}

interface ITimelineProps extends IAddProps {
  events: ITimelineEvent[];
}

// Work and education, newest first. Each entry reads like a line of a CV:
// what (the role), where, when and for how long, then what was done. The
// whole entry opens its dialog, like the chips and tiles below.
export const Timeline: FC<ITimelineProps> = ({ events, addLabel, onAdd }) => (
  <div className={scss.stack}>
    {events.length > 0 && (
      <ol className={scss.timeline}>
        {events.map((event) => (
          <li key={event.key}>
            <button
              type="button"
              className={scss.event}
              onClick={event.onEdit}
              aria-label={`Изменить: ${event.title}, ${event.place}`}
            >
              <span className={scss.eventHead}>
                <span className={scss.eventTitle}>{event.title}</span>
                <span className={scss.eventPlace}>
                  {event.place}
                  {event.tag && <span className={scss.tag}>{event.tag}</span>}
                </span>
                <span className={scss.period}>
                  {event.period}
                  {event.duration && (
                    <span className={scss.duration}> ({event.duration})</span>
                  )}
                </span>
              </span>
              <span className={scss.edit} aria-hidden="true">
                <PencilIcon />
              </span>
              {event.text && (
                <span className={scss.eventText}>{event.text}</span>
              )}
            </button>
          </li>
        ))}
      </ol>
    )}
    <AddRow addLabel={addLabel} onAdd={onAdd} />
  </div>
);

export interface IChip {
  key: number | string;
  // Before the text, e.g. a language's flag.
  icon?: ReactNode;
  label: string;
  code?: string;
  detail: string;
  onEdit: () => void;
}

interface IChipsProps extends IAddProps {
  chips: IChip[];
}

export const Chips: FC<IChipsProps> = ({ chips, addLabel, onAdd }) => (
  <ul className={scss.chips}>
    {chips.map((chip) => (
      <li key={chip.key}>
        <button
          type="button"
          className={scss.chip}
          onClick={chip.onEdit}
          aria-label={`Изменить: ${chip.label}`}
        >
          {chip.icon}
          <span className={scss.chipText}>
            <span className={scss.chipLabel}>{chip.label}</span>
            <span className={scss.chipDetail}>
              {chip.code && <b>{chip.code}</b>}
              {chip.detail}
            </span>
          </span>
        </button>
      </li>
    ))}
    <li>
      <button
        type="button"
        className={`${scss.chip} ${scss.chipAdd}`}
        onClick={onAdd}
      >
        <PlusIcon />
        {addLabel}
      </button>
    </li>
  </ul>
);

export interface ITile {
  key: number | string;
  image: string | null;
  title: string;
  // Read out instead of shown: the picture is what the tile shows.
  details: string[];
  onEdit: () => void;
}

interface ITilesProps extends IAddProps {
  tiles: ITile[];
}

// Pictures only, all cut to 3:4: the document itself tells them apart.
// Its name, issuer and date stay in the label and in the dialog. «Add» is
// the last tile on a wide screen; on a phone a tall tile beside nothing
// looked broken, so it's a full-width row under them, like education's.
export const Tiles: FC<ITilesProps> = ({ tiles, addLabel, onAdd }) => (
  <>
    <ul className={scss.tiles}>
      {tiles.map((tile) => (
        <li key={tile.key}>
          <button
            type="button"
            className={scss.tile}
            onClick={tile.onEdit}
            aria-label={`Изменить: ${[tile.title, ...tile.details].join(", ")}`}
          >
            {tile.image ? (
              <Image
                src={tile.image}
                alt=""
                width={300}
                height={400}
                sizes="(max-width: 767px) 50vw, 240px"
              />
            ) : (
              <span className={scss.tileTitle}>{tile.title}</span>
            )}
          </button>
        </li>
      ))}
      <li className={scss.tileAddCell}>
        <button
          type="button"
          className={`${scss.tile} ${scss.tileAdd}`}
          onClick={onAdd}
        >
          <PlusIcon />
          {addLabel}
        </button>
      </li>
    </ul>
    <button
      type="button"
      className={`${form.addRow} ${scss.addRowPhone}`}
      onClick={onAdd}
    >
      <PlusIcon />
      {addLabel}
    </button>
  </>
);
