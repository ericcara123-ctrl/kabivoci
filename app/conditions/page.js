export default function ConditionsPage() {
  return (
    <main className="page">
      <article className="content">
        <a href="/" className="back">← Retour à l'accueil</a>

        <h1>Conditions générales d'utilisation</h1>
        <p className="date">Dernière mise à jour : décembre 2026</p>

        <section>
          <h2>1. Présentation</h2>
          <p>
            KABIVO est une plateforme de services télécoms permettant
            de demander des achats de crédit, des transferts d'unités,
            des forfaits Internet et des souscriptions.
          </p>
        </section>

        <section>
          <h2>2. Fonctionnement du service</h2>
          <p>
            L'utilisateur choisit un service, renseigne les informations
            demandées et valide sa commande. Il est ensuite redirigé
            vers SasPay pour effectuer le paiement.
          </p>
        </section>

        <section>
          <h2>3. Paiement</h2>
          <p>
            Le traitement d'une commande commence après confirmation
            effective du paiement. Une commande dont le paiement n'est
            pas confirmé ne sera pas traitée.
          </p>
        </section>

        <section>
          <h2>4. Traitement des commandes</h2>
          <p>
            Les opérations sont réalisées manuellement par KABIVO
            après vérification du paiement. L'utilisateur doit fournir
            des informations exactes, notamment le numéro bénéficiaire.
          </p>
        </section>

        <section>
          <h2>5. Délais et incidents</h2>
          <p>
            Les délais peuvent varier selon le service demandé et
            la disponibilité des réseaux des opérateurs.
            En cas de difficulté, contactez notre service client.
          </p>
        </section>

        <section>
          <h2>6. Annulation et remboursement</h2>
          <p>
            Toute demande d'annulation ou de remboursement sera
            examinée individuellement selon l'état du paiement,
            l'exécution du service et les règles légales applicables.
          </p>
        </section>

        <section>
          <h2>7. Responsabilités</h2>
          <p>
            L'utilisateur est responsable de l'exactitude des
            informations fournies. KABIVO s'engage à traiter les
            demandes avec sérieux, sous réserve de la disponibilité
            des services et des réseaux concernés.
          </p>
        </section>

        <section>
          <h2>8. Protection des informations</h2>
          <p>
            Les informations communiquées sont utilisées pour recevoir,
            vérifier et traiter les commandes ainsi que leur suivi.
          </p>
        </section>

        <section>
          <h2>9. Contact</h2>
          <p>
            Pour toute question ou réclamation, contactez KABIVO
            sur WhatsApp au +225 01 70 51 47 27.
          </p>
          <a
            className="contact"
            href="https://wa.me/2250170514727"
            target="_blank"
            rel="noopener noreferrer"
          >
            Contacter le service client
          </a>
        </section>

        <section>
          <h2>10. Acceptation</h2>
          <p>
            L'utilisation de la plateforme implique la prise de
            connaissance des présentes conditions générales.
            KABIVO pourra les mettre à jour dans le respect
            des règles applicables.
          </p>
        </section>

        <footer>© {new Date().getFullYear()} KABIVO</footer>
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

        h1 {
          margin-top: 30px;
          font-size: 29px;
        }

        .date {
          color: #788398;
          font-size: 13px;
          margin-bottom: 30px;
        }

        section {
          margin: 25px 0;
          line-height: 1.7;
        }

        h2 {
          font-size: 19px;
          color: #1456d9;
        }

        p {
          color: #4c5870;
          font-size: 15px;
        }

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
          .content {
            padding: 20px;
          }

          h1 {
            font-size: 24px;
          }
        }
      `}</style>
    </main>
  );
}
