
import { redirect } from "next/navigation";
import { verifyAdmin } from "../../../lib/admin-auth";
import {
  setOrderStatus,
  verifyOrderPayment
} from "./actions";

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

  const pending = orders?.filter((o) => o.status === "pending").length || 0;
  const inProgress = orders?.filter((o) => o.status === "in_progress").length || 0;
  const completed = orders?.filter((o) => o.status === "completed").length || 0;

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f3f5f9",
      padding: "24px",
      fontFamily: "Arial, sans-serif",
      color: "#14213d"
    }}>
      <div style={{ maxWidth: "1100px", margin: "auto" }}>
        <h1>KAVIBO — Administration</h1>
        <p>Connecté : {user.email}</p>

        <section style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: "12px",
          margin: "24px 0"
        }}>
          {[
            ["En attente", pending],
            ["En cours", inProgress],
            ["Terminées", completed]
          ].map(([label, value]) => (
            <div key={label} style={{
              background: "#fff",
              padding: "18px",
              borderRadius: "12px"
            }}>
              <p>{label}</p>
              <h2>{value}</h2>
            </div>
          ))}
        </section>

        <h2>Commandes reçues</h2>

        {error ? (
          <p>Impossible de charger les commandes. Vérifie les autorisations de la base.</p>
        ) : !orders || orders.length === 0 ? (
          <p>Aucune commande pour le moment.</p>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {orders.map((order) => (
              <article key={order.id} style={{
                background: "#fff",
                padding: "20px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px #0000000d"
              }}>
                <h3>Commande n° {order.order_number}</h3>

                <p><strong>Client :</strong> {order.customer_name}</p>
                <p><strong>Téléphone :</strong> {order.customer_phone}</p>
                <p><strong>Opérateur :</strong> {order.operator}</p>
                <p><strong>Service :</strong> {order.service}</p>
                <p><strong>Destinataire :</strong> {order.recipient_phone}</p>
                <p><strong>Montant :</strong> {order.amount} FCFA</p>
                <p><strong>Paiement :</strong> {order.payment_method}</p>

                <p>
                  <strong>Statut du paiement :</strong>{" "}
                  {order.payment_status === "paid"
                    ? "PAYÉ"
                    : order.payment_status === "failed"
                    ? "ÉCHEC"
                    : "NON PAYÉ"}
                </p>

                {order.paid_at && (
                  <p>
                    <strong>Payé le :</strong>{" "}
                    {new Date(order.paid_at).toLocaleString("fr-FR")}
                  </p>
                )}

                {order.saspay_transaction_id && (
                  <p>
                    <strong>Transaction SasPay :</strong>{" "}
                    {order.saspay_transaction_id}
                  </p>
                )}

                <p>
                  <strong>Statut de la commande :</strong>{" "}
                  {order.status === "pending"
                    ? "En attente"
                    : order.status === "in_progress"
                    ? "En cours"
                    : order.status === "completed"
                    ? "Terminée"
                    : order.status}
                </p>

                <p>
                  <strong>Date :</strong>{" "}
                  {new Date(order.created_at).toLocaleString("fr-FR")}
                </p>

                {order.payment_status !== "paid" &&
                  order.saspay_checkout_session_id && (
                    <form
                      action={verifyOrderPayment}
                      style={{ marginTop: "16px" }}
                    >
                      <input
                        type="hidden"
                        name="order_id"
                        value={order.id}
                      />

                      <button
                        type="submit"
                        style={{
                          width: "100%",
                          padding: "14px",
                          border: "none",
                          borderRadius: "8px",
                          background: "#1456d9",
                          color: "white",
                          fontWeight: "bold",
                          cursor: "pointer"
                        }}
                      >
                        Vérifier le paiement SasPay
                      </button>
                    </form>
                  )}

                {order.payment_status !== "paid" &&
                  !order.saspay_checkout_session_id && (
                    <p style={{ color: "#b45309" }}>
                      Aucune session de paiement disponible.
                    </p>
                  )}

                {order.status !== "completed" && (
                  <div style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "10px",
                    marginTop: "18px"
                  }}>
                    <form action={setOrderStatus}>
                      <input type="hidden" name="order_id" value={order.id} />
                      <input type="hidden" name="status" value="in_progress" />

                      <button type="submit" style={{
                        padding: "12px 18px",
                        border: "none",
                        borderRadius: "8px",
                        background: "#2563eb",
                        color: "white",
                        fontWeight: "bold"
                      }}>
                        En cours
                      </button>
                    </form>

                    <form action={setOrderStatus}>
                      <input type="hidden" name="order_id" value={order.id} />
                      <input type="hidden" name="status" value="completed" />

                      <button type="submit" style={{
                        padding: "12px 18px",
                        border: "none",
                        borderRadius: "8px",
                        background: "#15803d",
                        color: "white",
                        fontWeight: "bold"
                      }}>
                        Terminée
                      </button>
                    </form>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
