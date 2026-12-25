"use client";

import { useActionState } from "react";
import { loginAction, type LoginActionState } from "@/app/admin/actions";
import styles from "./login.module.css";

const INITIAL_STATE: LoginActionState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className={styles.form}>
      {state.error ? (
        <div className={styles.errorBox} role="alert">
          {state.error}
        </div>
      ) : null}

      <div className={styles.field}>
        <label htmlFor="admin-email" className={styles.label}>
          Email address
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={styles.input}
          placeholder="admin@smartdecor.com"
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="admin-password" className={styles.label}>
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={styles.input}
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={styles.submitButton}
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
