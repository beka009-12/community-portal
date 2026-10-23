import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { type QueryKey, useQueryClient } from "@tanstack/react-query";
import { toFormFailure, type FormFailure } from "@/src/api/errors";
import { getMeReadQueryKey } from "@/src/api/generated/endpoints/me/me";
import type { ParseResult } from "@/src/lib/validation/form";

interface IDialogFormOptions<F extends string, T> {
  fields: readonly F[];
  parse: (formData: FormData) => ParseResult<T>;
  save: (values: T) => Promise<unknown>;
  onDone: () => void;
  // Refetched before the dialog closes. Most cabinet forms change GET me/.
  invalidate?: readonly QueryKey[];
}

const NO_ERRORS: FormFailure = { fieldErrors: {} };

// Shared wiring of the forms in a dialog: validation, the API's field
// errors, ids unique per dialog, and fresh data before the dialog closes, so
// the page already shows what was saved.
export function useDialogForm<F extends string, T>({
  fields,
  parse,
  save,
  onDone,
  invalidate = [getMeReadQueryKey()],
}: IDialogFormOptions<F, T>) {
  const queryClient = useQueryClient();
  const uid = useId();
  const ref = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<FormFailure>(NO_ERRORS);

  // The cursor goes to the first field that needs fixing.
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failure]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parse(new FormData(event.currentTarget));
    if (!parsed.success) {
      setFailure({ fieldErrors: parsed.fieldErrors });
      return;
    }
    setFailure(NO_ERRORS);
    setPending(true);
    try {
      await save(parsed.data);
    } catch (error) {
      setFailure(toFormFailure(error, fields));
      setPending(false);
      return;
    }
    await Promise.all(invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    onDone();
  };

  const errors = pending ? {} : failure.fieldErrors;
  const id = (name: F) => `${uid}-${name}`;
  const control = (name: F) => ({
    id: id(name),
    name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
  });

  return { ref, handleSubmit, pending, errors, message: failure.message, id, control };
}
