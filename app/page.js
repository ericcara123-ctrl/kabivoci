"use client";

import { useState } from "react";

const paymentNumbers = {
  "Wave": "0170514727",
  "Orange Money": "0716333719",
  "MTN MoMo": "0586317373",
};

const beneficiary = "Yao Kouassi Éric";

const initialForm = {
  customer_name: "",
  customer_phone: "",
  operator: "Orange",
  service: "Achat de crédit",
  recipient_phone: "",
  amount: "",
  payment_method: "Wave",
};

export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState(null);
  const [copied, setCopied] = useState(false);

  const paymentNumber = paymentNumbers[form.payment_method];

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(paymentNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setMessage("Impossible de copier le numéro. Veuillez le recopier.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setOrderNumber(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Impossible d'enregistrer votre demande."
        );
      }

      setOrderNumber(result.order_number);
      setMessage("Votre demande a été enregistrée.");
      setForm(initialForm);
    } catch (error) {
      setMessage(error.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <div className="container">
        <header className="header">
          <div className="logo">KABIVO</div>
          <p className="slogan">Votre cabine, en ligne.</p>
        </header>

        <section className="intro">
          <h1>Bienvenue chez KABIVO</h1>
          <p>
            Effectuez vos demandes de services télécoms simplement et
            rapidement.
          </p>
        </section>

        <section className="card">
          <h2>Faire une demande</h2>
          <p className="description">
            Remplissez les informations ci-dessous pour envoyer votre demande.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="customer_name">Nom et prénom</label>
            <input
              id="customer_name"
              name="customer_name"
              type="text"
              placeholder="Votre nom complet"
              value={form.customer_name}
              onChange={handleChange}
              required
              maxLength={80}
            />

            <label htmlFor="customer_phone">Votre numéro de téléphone</label>
            <input
              id="customer_phone"
              name="customer_phone"
              type="tel"
              placeholder="Ex : 0700000000"
              value={form.customer_phone}
              onChange={handleChange}
              required
            />

            <label htmlFor="operator">Opérateur concerné</label>
            <select
              id="operator"
              name="operator"
              value={form.operator}
              onChange={handleChange}
              required
            >
              <option value="Orange">Orange Côte d'Ivoire</option>
              <option value="MTN">MTN Côte d'Ivoire</option>
              <option value="Moov">Moov Africa Côte d'Ivoire</option>
            </select>

            <label htmlFor="service">Service souhaité</label>
            <select
              id="service"
              name="service"
              value={form.service}
              onChange={handleChange}
              required
            >
              <option value="Transfert d unités">Transfert d'unités</option>
              <option value="Achat de crédit">Achat de crédit</option>
              <option value="Forfait Internet">Forfait Internet</option>
              <option value="Souscription">Souscription</option>
            </select>

            <label htmlFor="recipient_phone">
              Numéro bénéficiaire
            </label>
            <input
              id="recipient_phone"
              name="recipient_phone"
              type="tel"
              placeholder="Numéro qui recevra le service"
              value={form.recipient_phone}
              onChange={handleChange}
              required
            />

            <label htmlFor="amount">Montant (FCFA)</label>
            <input
              id="amount"
              name="amount"
              type="number"
              placeholder="Ex : 1000"
              min="1"
              max="1000000"
              value={form.amount}
              onChange={handleChange}
              required
            />

            <label htmlFor="payment_method">Mode de paiement</label>
            <select
              id="payment_method"
              name="payment_method"
              value={form.payment_method}
              onChange={handleChange}
              required
            >
              <option value="Wave">Wave</option>
              <option value="Orange Money">Orange Money</option>
              <option value="MTN MoMo">MTN MoMo</option>
            </select>

            <div className="payment-box">
              <h3>Informations de paiement</h3>

              <p>
                Envoyez votre paiement avec le moyen choisi au numéro
                ci-dessous.
              </p>

              <div className="beneficiary">
                <span>Bénéficiaire</span>
                <strong>{beneficiary}</strong>
              </div>

              <div className="number-box">
                <strong>{paymentNumber}</strong>
                <button
                  type="button"
                  className="copy-button"
                  onClick={copyNumber}
                >
                  {copied ? "Numéro copié" : "Copier le numéro"}
                </button>
              </div>

              <p className="notice">
                NB : SVP, payez les frais d’envoi.
              </p>

              <p className="warning">
                Votre demande sera traitée après vérification de la réception
                effective du paiement.
              </p>
            </div>

            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? "Enregistrement..." : "Envoyer ma demande"}
            </button>
          </form>

          {message && (
            <div className="message">
              {message}
              {orderNumber && (
                <p>
                  Votre numéro de demande : <strong>#{orderNumber}</strong>
                </p>
              )}
            </div>
          )}
        </section>

        <footer className="footer">
          <p>© {new Date().getFullYear()} KABIVO. Tous droits réservés.</p>
          <p>Votre cabine, en ligne.</p>
        </footer>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .page {
          min-height: 100vh;
          background: #f3f6fb;
          padding: 25px 15px;
          color: #172033;
          font-family: Arial, sans-serif;
        }

        .container {
          max-width: 620px;
          margin: 0 auto;
        }

        .header {
          text-align: center;
          padding: 20px 0;
        }

        .logo {
          font-size: 34px;
          font-weight: 900;
          letter-spacing: 4px;
          color: #1456d9;
        }

        .slogan {
          color: #65718a;
          margin-top: 6px;
        }

        .intro {
          text-align: center;
          margin: 20px 0 25px;
        }

        .intro h1 {
          font-size: 27px;
          margin-bottom: 10px;
        }

        .intro p,
        .description {
          color: #65718a;
          line-height: 1.6;
        }

        .card {
          background: white;
          padding: 25px;
          border-radius: 18px;
          box-shadow: 0 8px 30px rgba(20, 40, 80, 0.07);
        }

        .card h2 {
          margin-top: 0;
          font-size: 23px;
        }

        label {
          display: block;
          font-weight: 700;
          margin: 18px 0 8px;
          font-size: 14px;
        }

        input,
        select {
          width: 100%;
          padding: 14px;
          border: 1px solid #dce3ee;
          border-radius: 10px;
          font-size: 15px;
          background: white;
          color: #172033;
        }

        input:focus,
        select:focus {
          outline: 2px solid #1456d9;
          border-color: #1456d9;
        }

        .payment-box {
          margin-top: 25px;
          padding: 20px;
          border-radius: 14px;
          background: #f0f5ff;
          border: 1px solid #d9e5ff;
        }

        .payment-box h3 {
          margin-top: 0;
          color: #1456d9;
        }

        .payment-box p {
          line-height: 1.6;
          font-size: 14px;
        }

        .beneficiary {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin: 18px 0;
        }

        .beneficiary span {
          color: #65718a;
          font-size: 13px;
        }

        .number-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          background: white;
          padding: 12px;
          border-radius: 10px;
          flex-wrap: wrap;
        }

        .number-box strong {
          font-size: 19px;
          letter-spacing: 1px;
        }

        .copy-button {
          background: #e3edff;
          color: #1456d9;
          border: none;
          border-radius: 8px;
          padding: 10px 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .notice {
          margin-top: 18px;
          font-weight: 800;
          color: #172033;
        }

        .warning {
          color: #8a5700;
          background: #fff5dc;
          padding: 12px;
          border-radius: 8px;
        }

        .submit-button {
          width: 100%;
          margin-top: 25px;
          padding: 16px;
          border: none;
          border-radius: 11px;
          background: #1456d9;
          color: white;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
        }

        .submit-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .message {
          margin-top: 20px;
          padding: 15px;
          border-radius: 10px;
          background: #eaf7ef;
          color: #176536;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .footer {
          text-align: center;
          padding: 25px 0;
          color: #7a8497;
          font-size: 13px;
        }

        @media (max-width: 480px) {
          .card {
            padding: 18px;
          }

          .intro h1 {
            font-size: 23px;
          }

          .number-box {
            align-items: stretch;
            flex-direction: column;
          }
        }
      `}</style>
    </main>
  );
}
