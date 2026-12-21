"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        throw new Error("Ce compte n'est pas autorisé à accéder à l'administration.");
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error.message || "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      background: "#101827",
      fontFamily: "Arial, sans-serif"
    }}>
      <form onSubmit={handleLogin} style={{
        width: "100%",
        maxWidth: "420px",
        padding: "32px",
        borderRadius: "18px",
        background: "#ffffff",
        boxShadow: "0 15px 50px #00000040"
      }}>
        <h1 style={{ color: "#14213d", marginBottom: "8px" }}>
          KABIVO
        </h1>

        <p style={{ color: "#64748b", marginBottom: "28px" }}>
          Administration sécurisée
        </p>

        <label style={{ display: "block", marginBottom: "8px" }}>
          Adresse e-mail
        </label>

        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "20px",
            border: "1px solid #cbd5e1",
            borderRadius: "9px",
            boxSizing: "border-box"
          }}
        />

        <label style={{ display: "block", marginBottom: "8px" }}>
          Mot de passe
        </label>

        <input
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "20px",
            border: "1px solid #cbd5e1",
            borderRadius: "9px",
            boxSizing: "border-box"
          }}
        />

        {message && (
          <p style={{ color: "#dc2626", marginBottom: "16px" }}>
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "15px",
            border: "none",
            borderRadius: "9px",
            background: "#14213d",
            color: "#ffffff",
            fontWeight: "bold",
            cursor: loading ? "wait" : "pointer"
          }}
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </main>
  );
}
