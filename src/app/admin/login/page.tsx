import { redirect } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";
import { getAdminSession } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";
import styles from "./login.module.css";

export default async function AdminLoginPage() {
  const session = await getAdminSession();

  if (session.status === "authorized") {
    redirect("/admin");
  }

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>Smart Decor</p>
        <h1 className={styles.title}>Admin Sign In</h1>
        <p className={styles.subtitle}>
          Authorized personnel only. Sign in with your studio credentials.
        </p>

        {session.status === "forbidden" ? (
          <div className={styles.form}>
            <div className={styles.errorBox} role="alert">
              Access denied. The signed-in account is not authorized for admin
              access.
            </div>
            <form action={logoutAction}>
              <button type="submit" className={styles.submitButton}>
                Sign out
              </button>
            </form>
          </div>
        ) : (
          <LoginForm />
        )}
      </section>
    </div>
  );
}
