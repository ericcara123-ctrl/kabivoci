"use client";
import { useState } from "react";
const initialForm = {
  customer_name: "",
  customer_phone: "",
  operator: "Orange",
  service: "Achat de crédit",
  recipient_phone: "",
  amount: "",
};
export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState(null);
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage("");
    setOrderNumber(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.error || "Impossible de créer votre paiement."
        );
      }
      if (!result.checkout_url) {
        throw new Error("Lien de paiement indisponible.");
      }
      setOrderNumber(result.order_number);
      setMessage("Commande enregistrée. Redirection vers SasPay...");
      window.location.assign(result.checkout_url);
    } catch (error) {
      setMessage(error.message || "Une erreur est survenue.");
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
            Effectuez vos demandes de services télécoms simplement et rapidement.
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
            <div className="payment-box">
              <div className="payment-icon">🔒</div>
              <h3>Paiement sécurisé avec SasPay</h3>
              <p>
                Après validation de votre demande, vous serez redirigé
                vers la plateforme sécurisée SasPay.
              </p>
              <ul>
                <li>Choisissez votre moyen de paiement.</li>
                <li>Effectuez le paiement sur SasPay.</li>
                <li>Votre commande sera traitée après confirmation du paiement.</li>
              </ul>
              <p className="secure">
                Vos informations de paiement sont traitées par SasPay.
              </p>
            </div>
            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading
                ? "Préparation du paiement..."
                : "Continuer vers le paiement"}
            </button>
          </form>
          {message && (
            <div className="message">
              {message}
              {orderNumber && (
                <p>
                  Votre numéro de commande : <strong>#{orderNumber}</strong>
                </p>
              )}
            </div>
          )}
        </section>
        <section className="contact-box">
          <h2>Besoin d'aide ?</h2>
          <p>
            Notre service client est disponible sur WhatsApp
            pour vous accompagner et répondre à vos questions.
          </p>
          <a
            className="whatsapp-button"
            href="https://wa.me/2250170514727"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>✆</span> Contacter KABIVO sur WhatsApp
          </a>
          <p className="contact-number">
            +225 01 70 51 47 27
          </p>
        </section>
        <footer className="footer">
          <p>
            © {new Date().getFullYear()} KABIVO. Tous droits réservés.
          </p>
          <p>Votre cabine, en ligne.</p>
          <p>
            <a href="/conditions">
              Conditions générales d'utilisation
            </a>
          </p>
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
        .payment-icon {
          font-size: 28px;
        }
        .payment-box h3 {
          margin-top: 10px;
          color: #1456d9;
        }
        .payment-box p,
        .payment-box li {
          line-height: 1.7;
          font-size: 14px;
        }
        .payment-box ul {
          padding-left: 20px;
        }
        .secure {
          color: #176536;
          font-weight: 700;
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
        .contact-box {
          margin-top: 22px;
          padding: 24px 18px;
          border-radius: 18px;
          background: white;
          text-align: center;
          box-shadow: 0 8px 30px rgba(20, 40, 80, 0.07);
        }
        .contact-box h2 {
          margin-top: 0;
          font-size: 21px;
        }
        .contact-box p {
          color: #65718a;
          line-height: 1.6;
          font-size: 14px;
        }
        .whatsapp-button {
          display: block;
          margin-top: 18px;
          padding: 15px 12px;
          border-radius: 11px;
          background: #168b50;
          color: white;
          text-decoration: none;
          font-weight: 800;
          font-size: 15px;
        }
        .whatsapp-button span {
          margin-right: 7px;
          font-size: 19px;
        }
        .contact-number {
          font-weight: 700;
          margin-bottom: 0;
        }
        .footer {
          text-align: center;
          padding: 25px 0;
          color: #7a8497;
          font-size: 13px;
        }
        .footer a {
          color: #1456d9;
          text-decoration: none;
          font-weight: 700;
        }
        .footer a:hover {
          text-decoration: underline;
        }
        @media (max-width: 480px) {
          .card {
            padding: 18px;
          }
          .intro h1 {
            font-size: 23px;
          }
        }
      `}</style>
    </main>
  );
}
