"use client";

import { type FC, type KeyboardEvent, type ReactNode, useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { login, type LoginState } from "@/src/actions/auth";
import { motionTokens } from "@/src/lib/motion-tokens";
import scss from "./LoginForm.module.scss";

const INITIAL_STATE: LoginState = {};

interface IIconProps {
  children: ReactNode;
  className?: string;
}

const Icon: FC<IIconProps> = ({ children, className }) => (
  <svg
    className={className}
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

interface IEyeIconProps {
  open: boolean;
}

const EyeIcon: FC<IEyeIconProps> = ({ open }) => (
  <Icon>
    {open ? (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M10.7 5.1A9.9 9.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.2" />
        <path d="M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        <path d="m2 2 20 20" />
      </>
    )}
  </Icon>
);

const LoginForm: FC = () => {
  const [state, formAction, pending] = useActionState(login, INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // After a failed attempt the cursor goes where the fix is: the empty field,
  // or the password (cleared by the form reset) after wrong credentials.
  useEffect(() => {
    if (state.fieldErrors?.username) usernameRef.current?.focus();
    else if (state.fieldErrors?.password || state.error) passwordRef.current?.focus();
  }, [state]);

  const handlePasswordKey = (event: KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(event.getModifierState("CapsLock"));
  };

  // Errors from the previous attempt hide while the next one runs.
  const usernameError = pending ? undefined : state.fieldErrors?.username;
  const passwordError = pending ? undefined : state.fieldErrors?.password;
  const formError = pending ? undefined : state.error;

  return (
    <form action={formAction} className={scss.form} noValidate>
      <div className={scss.field}>
        <label htmlFor="username">Логин</label>
        <div className={scss.control}>
          <Icon className={scss.icon}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
          </Icon>
          <input
            ref={usernameRef}
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={state.username}
            aria-invalid={Boolean(usernameError)}
            aria-describedby={usernameError ? "username-error" : undefined}
            required
          />
        </div>
        {usernameError && (
          <p id="username-error" className={scss.error}>
            {usernameError}
          </p>
        )}
      </div>

      <div className={scss.field}>
        <label htmlFor="password">Пароль</label>
        <div className={scss.control}>
          <Icon className={scss.icon}>
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </Icon>
          <input
            ref={passwordRef}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={Boolean(passwordError)}
            aria-describedby={
              [passwordError && "password-error", capsLock && "password-caps"].filter(Boolean).join(" ") || undefined
            }
            onKeyDown={handlePasswordKey}
            onKeyUp={handlePasswordKey}
            onBlur={() => setCapsLock(false)}
            required
          />
          <button
            type="button"
            className={scss.toggle}
            aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((value) => !value)}
          >
            <EyeIcon open={!showPassword} />
          </button>
        </div>
        {passwordError && (
          <p id="password-error" className={scss.error}>
            {passwordError}
          </p>
        )}
        {capsLock && (
          <p id="password-caps" className={scss.hint}>
            Включён Caps Lock
          </p>
        )}
      </div>

      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {formError && (
            <motion.p
              key={formError}
              role="alert"
              className={scss.alert}
              initial={{ opacity: 0, y: -motionTokens.distance.xs }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
            >
              <Icon className={scss.alertIcon}>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5v5M12 16.5h.01" />
              </Icon>
              {formError}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <button type="submit" className={scss.submit} disabled={pending} aria-busy={pending}>
        {pending && <span className={scss.spinner} aria-hidden="true" />}
        {pending ? "Входим…" : "Войти"}
      </button>
    </form>
  );
};

export default LoginForm;
