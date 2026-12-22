
"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin } from "../../../lib/admin-auth";

export async function setOrderStatus(formData) {
  const orderId = formData.get("order_id");
  const status = formData.get("status");

  if (
    typeof orderId !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(orderId) ||
    !["in_progress", "completed"].includes(status)
  ) {
    throw new Error("Informations invalides.");
  }

  const { authorized, supabase } = await verifyAdmin();

  if (!authorized || !supabase) {
    throw new Error("Accès non autorisé.");
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, payment_status")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError || !order) {
    throw new Error("Commande introuvable.");
  }

  if (order.payment_status !== "paid") {
    throw new Error(
      "Impossible de traiter une commande dont le paiement n'est pas confirmé."
    );
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      status,
      updated_at: new Date().toISOString()
    })
    .eq("id", orderId)
    .eq("payment_status", "paid")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    throw new Error("Impossible de modifier la commande.");
  }

  revalidatePath("/admin/dashboard");
}

export async function verifyOrderPayment(formData) {
  const orderId = formData.get("order_id");

  if (
    typeof orderId !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(orderId)
  ) {
    throw new Error("Identifiant de commande invalide.");
  }

  const { authorized, supabase } = await verifyAdmin();

  if (!authorized || !supabase) {
    throw new Error("Accès non autorisé.");
  }

  const secret = process.env.SASAPAY_SECRET_KEY;

  if (!secret) {
    throw new Error("Configuration SasPay manquante.");
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError || !order) {
    throw new Error("Commande introuvable.");
  }

  if (!order.saspay_checkout_session_id) {
    throw new Error("Aucune session de paiement pour cette commande.");
  }

  if (order.payment_status === "paid") {
    revalidatePath("/admin/dashboard");
    return;
  }

  const headers = {
    Authorization: `Bearer ${secret}`,
    "Content-Type": "application/json"
  };

  const sessionResponse = await fetch(
    `https://api.saspay.me/api/v1/checkout-sessions/${encodeURIComponent(order.saspay_checkout_session_id)}/status/`,
    {
      method: "GET",
      headers,
      cache: "no-store"
    }
  );

  if (!sessionResponse.ok) {
    throw new Error("Impossible de vérifier le paiement auprès de SasPay.");
  }

  const session = await sessionResponse.json();

  if (
    session.id !== order.saspay_checkout_session_id ||
    session.status !== "PAID" ||
    session.transaction_status !== "SUCCESS" ||
    !session.transaction_id
  ) {
    revalidatePath("/admin/dashboard");
    return;
  }

  const transactionResponse = await fetch(
    `https://api.saspay.me/api/v1/transactions/${encodeURIComponent(session.transaction_id)}/`,
    {
      method: "GET",
      headers,
      cache: "no-store"
    }
  );

  if (!transactionResponse.ok) {
    throw new Error("Impossible de vérifier les détails de la transaction.");
  }

  const transaction = await transactionResponse.json();

  const requestedAmount = Number(transaction.requested_amount);
  const orderAmount = Number(order.amount);

  if (
    transaction.id !== session.transaction_id ||
    transaction.status !== "SUCCESS" ||
    transaction.transaction_type !== "PAIEMENT" ||
    transaction.flow_direction !== "INBOUND" ||
    transaction.currency !== "XOF" ||
    !Number.isFinite(requestedAmount) ||
    Math.abs(requestedAmount - orderAmount) > 0.001
  ) {
    throw new Error(
      "Les informations du paiement ne correspondent pas à la commande."
    );
  }

  const { data: updatedOrder, error: updateError } = await supabase
    .from("orders")
    .update({
      payment_status: "paid",
      saspay_transaction_id: transaction.id,
      paid_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq("id", orderId)
    .eq("payment_status", "unpaid")
    .select("id")
    .maybeSingle();

  if (updateError || !updatedOrder) {
    throw new Error("Impossible de confirmer le paiement de cette commande.");
  }

  revalidatePath("/admin/dashboard");
}
