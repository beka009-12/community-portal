"use client";

import type { FC } from "react";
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
  period: string;
  // Still there: the dot is filled.
  current: boolean;
  title: string;
  place: string;
  tag?: string;
  text?: string;
  onEdit: () => void;
}

interface ITimelineProps extends IAddProps {
  events: ITimelineEvent[];
}

// Work and education really are a sequence in time, so they read as one:
// dates on the left, a line joining the places.
export const Timeline: FC<ITimelineProps> = ({ events, addLabel, onAdd }) => (
  <div className={scss.stack}>
    {events.length > 0 && (
      <ol className={scss.timeline}>
        {events.map((event) => (
          <li key={event.key} className={event.current ? scss.current : undefined}>
            {/* The whole entry opens it, like the chips and tiles below: no
                separate edit button per row. */}
            <button type="button" className={scss.event} onClick={event.onEdit} aria-label={`Изменить: ${event.title}`}>
              <span className={scss.period}>{event.period}</span>
              <span className={scss.eventBody}>
                <span className={scss.eventTitle}>{event.title}</span>
                <span className={scss.eventPlace}>
                  {event.place}
                  {event.tag && <span className={scss.tag}>{event.tag}</span>}
                </span>
                {event.text && <span className={scss.eventText}>{event.text}</span>}
              </span>
              <span className={scss.edit} aria-hidden="true">
                <PencilIcon />
              </span>
            </button>
          </li>
        ))}
      </ol>
    )}
    {/* Empty: the whole section is this one row. Otherwise a light link
        lined up with the entries' text. */}
    {events.length > 0 ? (
      <button type="button" className={scss.addMore} onClick={onAdd}>
        <PlusIcon />
        {addLabel}
      </button>
    ) : (
      <AddRow addLabel={addLabel} onAdd={onAdd} />
    )}
  </div>
);

export interface IChip {
  key: number | string;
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
        <button type="button" className={scss.chip} onClick={chip.onEdit} aria-label={`Изменить: ${chip.label}`}>
          <span className={scss.chipLabel}>{chip.label}</span>
          <span className={scss.chipDetail}>
            {chip.code && <b>{chip.code}</b>}
            {chip.detail}
          </span>
        </button>
      </li>
    ))}
    <li>
      <button type="button" className={`${scss.chip} ${scss.chipAdd}`} onClick={onAdd}>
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
  lines: string[];
  onEdit: () => void;
}

interface ITilesProps extends IAddProps {
  tiles: ITile[];
}

export const Tiles: FC<ITilesProps> = ({ tiles, addLabel, onAdd }) => (
  <ul className={scss.tiles}>
    {tiles.map((tile) => (
      <li key={tile.key}>
        <button type="button" className={scss.tile} onClick={tile.onEdit} aria-label={`Изменить: ${tile.title}`}>
          <span className={scss.tileImage}>
            {tile.image && <Image src={tile.image} alt="" width={320} height={240} unoptimized />}
          </span>
          <span className={scss.tileText}>
            <span className={scss.tileTitle}>{tile.title}</span>
            {tile.lines.map((line) => (
              <span key={line} className={scss.tileLine}>
                {line}
              </span>
            ))}
          </span>
        </button>
      </li>
    ))}
    <li>
      <button type="button" className={`${scss.tile} ${scss.tileAdd}`} onClick={onAdd}>
        <PlusIcon />
        {addLabel}
      </button>
    </li>
  </ul>
);
