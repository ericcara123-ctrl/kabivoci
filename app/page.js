
"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    operator: "Orange",
    service: "Achat de crédit",
    recipient_phone: "",
    amount: "",
    payment_method: "Orange Money",
    payment_reference: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState(null);

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function submitOrder(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setOrderNumber(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Une erreur est survenue.");
      }

      setOrderNumber(result.order_number);
      setMessage("Votre demande a bien été enregistrée.");
      setForm({
        customer_name: "",
        customer_phone: "",
        operator: "Orange",
        service: "Achat de crédit",
        recipient_phone: "",
        amount: "",
        payment_method: "Orange Money",
        payment_reference: ""
      });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080d1a",
      color: "white",
      fontFamily: "Arial, sans-serif",
      padding: "24px 16px"
    }}>
      <header style={{
        maxWidth: "1000px",
        margin: "auto",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 0 35px"
      }}>
        <div>
          <h1 style={{
            color: "#39d5bd",
            fontSize: "30px",
            margin: 0,
            letterSpacing: "2px"
          }}>KABIVO</h1>
          <small style={{ color: "#aab6ca" }}>
            Votre cabine, en ligne.
          </small>
        </div>
        <span style={{
          color: "#39d5bd",
          fontSize: "13px"
        }}>CÔTE D'IVOIRE</span>
      </header>

      <section style={{
        maxWidth: "1000px",
        margin: "auto",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
        gap: "35px",
        alignItems: "center"
      }}>
        <div>
          <p style={{
            color: "#39d5bd",
            fontWeight: "bold",
            letterSpacing: "2px"
          }}>VOS SERVICES TÉLÉCOMS</p>

          <h2 style={{
            fontSize: "clamp(34px, 6vw, 54px)",
            lineHeight: 1.1,
            margin: "15px 0"
          }}>
            Vos opérations télécoms, simplement.
          </h2>

          <p style={{
            color: "#aab6ca",
            lineHeight: 1.8,
            fontSize: "16px"
          }}>
            Transfert d'unités, crédit, forfaits Internet
            et souscriptions. Faites votre demande
            directement en ligne.
          </p>

          <div style={{
            marginTop: "25px",
            color: "#39d5bd",
            fontSize: "14px"
          }}>
            Orange · MTN · Moov
          </div>
        </div>

        <form onSubmit={submitOrder} style={{
          background: "#111b2e",
          border: "1px solid #263650",
          borderRadius: "18px",
          padding: "24px",
          display: "grid",
          gap: "14px"
        }}>
          <h2 style={{ margin: "0 0 5px", fontSize: "23px" }}>
            Passer une commande
          </h2>

          <label>Votre nom</label>
          <input required maxLength={80}
            value={form.customer_name}
            onChange={(e) => update("customer_name", e.target.value)}
            placeholder="Votre nom complet"
            style={fieldStyle}
          />

          <label>Votre numéro de téléphone</label>
          <input required type="tel"
            value={form.customer_phone}
            onChange={(e) => update("customer_phone", e.target.value)}
            placeholder="Ex : 0700000000"
            style={fieldStyle}
          />

          <label>Opérateur</label>
          <select value={form.operator}
            onChange={(e) => update("operator", e.target.value)}
            style={fieldStyle}>
            <option>Orange</option>
            <option>MTN</option>
            <option>Moov</option>
          </select>

          <label>Service souhaité</label>
          <select value={form.service}
            onChange={(e) => update("service", e.target.value)}
            style={fieldStyle}>
            <option value="Achat de crédit">Achat de crédit</option>
            <option value="Transfert d unités">Transfert d'unités</option>
            <option value="Forfait Internet">Forfait Internet</option>
            <option value="Souscription">Souscription</option>
          </select>

          <label>Numéro bénéficiaire</label>
          <input required type="tel"
            value={form.recipient_phone}
            onChange={(e) => update("recipient_phone", e.target.value)}
            placeholder="Numéro à créditer"
            style={fieldStyle}
          />

          <label>Montant (FCFA)</label>
          <input required type="number" min="1" max="1000000"
            value={form.amount}
            onChange={(e) => update("amount", e.target.value)}
            placeholder="Ex : 1000"
            style={fieldStyle}
          />

          <label>Moyen de paiement</label>
          <select value={form.payment_method}
            onChange={(e) => update("payment_method", e.target.value)}
            style={fieldStyle}>
            <option>Orange Money</option>
            <option>MTN MoMo</option>
            <option>Wave</option>
          </select>

          <label>Référence du paiement (facultatif)</label>
          <input
            value={form.payment_reference}
            onChange={(e) => update("payment_reference", e.target.value)}
            placeholder="Référence de transaction"
            style={fieldStyle}
          />

          <p style={{
            color: "#aab6ca",
            fontSize: "12px",
            lineHeight: 1.6
          }}>
            Votre demande sera traitée après vérification
            effective du paiement. Une confirmation de
            paiement déclarée ne suffit pas.
          </p>

          <button disabled={loading} type="submit" style={{
            background: "#39d5bd",
            color: "#07131d",
            border: 0,
            borderRadius: "10px",
            padding: "16px",
            fontWeight: "bold",
            fontSize: "16px",
            cursor: "pointer",
            opacity: loading ? 0.6 : 1
          }}>
            {loading ? "Envoi en cours..." : "Envoyer ma demande"}
          </button>

          {message && (
            <div role="status" style={{
              color: orderNumber ? "#39d5bd" : "#ffb4a9",
              lineHeight: 1.6,
              fontSize: "14px"
            }}>
              {message}
              {orderNumber && (
                <p>Votre numéro de commande : {orderNumber}</p>
              )}
            </div>
          )}
        </form>
      </section>

      <footer style={{
        maxWidth: "1000px",
        margin: "55px auto 10px",
        borderTop: "1px solid #263650",
        paddingTop: "20px",
        textAlign: "center",
        color: "#8290a7",
        fontSize: "13px"
      }}>
        © 2026 KABIVO — Votre cabine, en ligne.
      </footer>
    </main>
  );
}

const fieldStyle = {
  width: "100%",
  padding: "13px",
  borderRadius: "9px",
  border: "1px solid #34445e",
  background: "#0b1424",
  color: "white",
  outline: "none"
};
