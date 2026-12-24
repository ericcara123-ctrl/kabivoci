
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

            <label htmlFor="recipient_phone">Numéro bénéficiaire</label>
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
          <p>
            <a href="/confidentialite">
              Politique de confidentialité
            </a>
          </p>
        </footer>

      </div>
    </main>
  );
}
