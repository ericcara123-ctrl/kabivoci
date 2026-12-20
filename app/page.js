export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "30px",
      textAlign: "center"
    }}>
      <h1 style={{ fontSize: "48px", letterSpacing: "4px" }}>
        KABIVO
      </h1>

      <p style={{ fontSize: "20px", color: "#aab5cc" }}>
        Votre cabine, en ligne.
      </p>

      <p style={{ color: "#aab5cc", maxWidth: "450px" }}>
        Vos services télécoms simplement, rapidement et en toute confiance.
      </p>
    </main>
  );
}
