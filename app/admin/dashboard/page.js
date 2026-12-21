import { redirect } from "next/navigation";
import { verifyAdmin } from "../../../lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const { authorized, user, supabase } = await verifyAdmin();

  if (!authorized) {
    redirect("/admin/login");
  }

  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f6fb",
      padding: "24px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ maxWidth: "1100px", margin: "auto" }}>
        <h1 style={{ color: "#14213d" }}>KABIVO — Administration</h1>
        <p>Connecté : {user.email}</p>

        <h2>Commandes reçues</h2>

        {error ? (
          <p>Impossible de charger les commandes. Les autorisations de la base doivent encore être configurées.</p>
        ) : !orders || orders.length === 0 ? (
          <p>Aucune commande pour le moment.</p>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {orders.map((order) => (
              <article key={order.id} style={{
                background: "#fff",
                padding: "18px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px #00000010"
              }}>
                <h3>Commande n° {order.order_number}</h3>
                <p><strong>Client :</strong> {order.customer_name}</p>
                <p><strong>Téléphone :</strong> {order.customer_phone}</p>
                <p><strong>Opérateur :</strong> {order.operator}</p>
                <p><strong>Service :</strong> {order.service}</p>
                <p><strong>Numéro destinataire :</strong> {order.recipient_phone}</p>
                <p><strong>Montant :</strong> {order.amount} FCFA</p>
                <p><strong>Paiement :</strong> {order.payment_method}</p>
                <p><strong>Statut :</strong> {order.status}</p>
                <p><strong>Date :</strong> {new Date(order.created_at).toLocaleString("fr-FR")}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
