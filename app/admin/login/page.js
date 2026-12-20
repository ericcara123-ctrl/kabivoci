"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
 
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        throw new Error("Accès réservé à l'administrateur.");
      }

      router.push("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <form onSubmit={handleLogin} style={styles.card}>
        <h1 style={styles.logo}>KABIVO</h1>
        <p style={styles.subtitle}>Espace administrateur sécurisé</p>

        <label style={styles.label}>Adresse e-mail</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Votre adresse e-mail"
          required
          style={styles.input}
        />

        <label style={styles.label}>Mot de passe</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Votre mot de passe"
          required
          style={styles.input}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <p style={styles.footer}>Accès strictement réservé à l'administrateur.</p>
      </form>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f1f5fb",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#fff",
    padding: "32px 24px",
    borderRadius: "18px",
    boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
  },
  logo: {
    textAlign: "center",
    color: "#1456d9",
    fontSize: "34px",
    letterSpacing: "4px",
    marginBottom: "8px",
  },
  subtitle: {
    textAlign: "center",
    color: "#64748b",
    marginBottom: "30px",
  },
  label: {
    display: "block",
    fontWeight: "bold",
    marginBottom: "8px",
    marginTop: "18px",
  },
  input: {
    width: "100%",
    padding: "14px",
    border: "1px solid #d8e0eb",
    borderRadius: "9px",
    fontSize: "16px",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "15px",
    marginTop: "25px",
    background: "#1456d9",
    color: "#fff",
    border: "none",
    borderRadius: "9px",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
  },
  error: {
    color: "#c62828",
    background: "#fff0f0",
    padding: "10px",
    borderRadius: "8px",
  },
  footer: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "12px",
    marginTop: "22px",
  },
};
