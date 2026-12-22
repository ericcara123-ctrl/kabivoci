
"use client";

export default function ConfidentialitePage() {
  return (
    <main className="page">
      <article className="content">
        <a href="/" className="back">← Retour à l'accueil</a>

        <h1>Politique de confidentialité</h1>
        <p className="date">Dernière mise à jour : décembre 2026</p>

        <section>
          <h2>1. Présentation</h2>
          <p>
            KABIVO accorde de l'importance à la confidentialité
            et à la protection des informations personnelles
            de ses utilisateurs.
          </p>
        </section>

        <section>
          <h2>2. Informations collectées</h2>
          <p>Lors d'une commande, nous pouvons collecter :</p>
          <ul>
            <li>Le nom du client ;</li>
            <li>Son numéro de téléphone ;</li>
            <li>Le numéro du bénéficiaire ;</li>
            <li>L'opérateur et le service demandé ;</li>
            <li>Le montant de la commande ;</li>
            <li>Les informations nécessaires au suivi du paiement.</li>
          </ul>
        </section>

        <section>
          <h2>3. Utilisation des informations</h2>
          <p>
            Ces informations servent à enregistrer les commandes,
            vérifier les paiements, effectuer les services demandés,
            assurer le suivi des opérations et répondre aux clients.
          </p>
        </section>

        <section>
          <h2>4. Paiements</h2>
          <p>
            Les paiements sont traités par notre prestataire
            SasPay. Les informations nécessaires au traitement
            peuvent lui être transmises. KABIVO ne demande pas
            le mot de passe du portefeuille mobile du client.
          </p>
        </section>

        <section>
          <h2>5. Accès aux informations</h2>
          <p>
            Les informations sont accessibles aux personnes
            autorisées qui en ont besoin pour gérer les commandes.
            Elles ne sont pas destinées à être vendues.
          </p>
        </section>

        <section>
          <h2>6. Conservation et sécurité</h2>
          <p>
            KABIVO met en œuvre des mesures destinées à protéger
            les informations contre les accès non autorisés,
            la perte ou l'utilisation abusive. Les données sont
            conservées pendant la durée nécessaire aux finalités
            prévues et aux obligations applicables.
          </p>
        </section>

        <section>
          <h2>7. Droits des utilisateurs</h2>
          <p>
            Pour toute demande concernant leurs informations
            personnelles, les utilisateurs peuvent contacter
            KABIVO afin de demander l'accès, la rectification
            ou, lorsque la réglementation le permet,
            la suppression de leurs données.
          </p>
        </section>

        <section>
          <h2>8. Modifications</h2>
          <p>
            Cette politique peut être mise à jour pour tenir
            compte de l'évolution du service ou des règles applicables.
          </p>
        </section>

        <section>
          <h2>9. Contact</h2>
          <p>
            Pour toute question relative à la confidentialité,
            contactez notre service client sur WhatsApp.
          </p>
          <a className="contact"
            href="https://wa.me/2250170514727"
            target="_blank"
            rel="noopener noreferrer">
            Contacter le service client
          </a>
        </section>

        <footer>© 2026 KABIVO — Tous droits réservés.</footer>
      </article>

      <style jsx>{`
        .page {
          min-height: 100vh;
          background: #f3f6fb;
          padding: 30px 15px;
          color: #172033;
          font-family: Arial, sans-serif;
        }
        .content {
          max-width: 760px;
          margin: auto;
          padding: 30px;
          background: white;
          border-radius: 18px;
          box-shadow: 0 8px 30px rgba(20,40,80,.07);
        }
        .back {
          color: #1456d9;
          text-decoration: none;
          font-weight: bold;
        }
        h1 { margin-top: 30px; font-size: 29px; }
        .date { color: #788398; font-size: 13px; }
        section { margin: 25px 0; line-height: 1.7; }
        h2 { font-size: 19px; color: #1456d9; }
        p, li { color: #4c5870; font-size: 15px; }
        .contact {
          display: inline-block;
          margin-top: 10px;
          padding: 12px 18px;
          border-radius: 9px;
          background: #168b50;
          color: white;
          text-decoration: none;
          font-weight: bold;
        }
        footer {
          margin-top: 35px;
          text-align: center;
          color: #788398;
          font-size: 13px;
        }
        @media (max-width: 480px) {
          .content { padding: 20px; }
          h1 { font-size: 24px; }
        }
      `}</style>
    </main>
  );
}
