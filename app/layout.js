import "./globals.css";

export const metadata = {
  title: "KABIVO — Votre cabine, en ligne",
  description: "Vos services télécoms simplement en ligne en Côte d'Ivoire."
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
