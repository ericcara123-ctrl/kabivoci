
"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin } from "../../../lib/admin-auth";

export async function setOrderStatus(previousState, formData) {
  try {
    const orderId = formData.get("order_id");
    const status = formData.get("status");

    if (
      typeof orderId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(orderId) ||
      !["in_progress", "completed"].includes(status)
    ) {
      return { success: false, message: "Informations invalides." };
    }

    const { authorized, supabase } = await verifyAdmin();

    if (!authorized || !supabase) {
      return { success: false, message: "Accès non autorisé." };
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, payment_status")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError || !order) {
      return { success: false, message: "Commande introuvable." };
    }

    if (order.payment_status !== "paid") {
      return {
        success: false,
        message: "Paiement non confirmé. Commande non modifiée."
      };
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
      return {
        success: false,
        message: "Impossible de modifier la commande."
      };
    }

    revalidatePath("/admin/dashboard");

    return { success: true, message: "Statut de la commande mis à jour." };
  } catch (error) {
    console.error("setOrderStatus error:", error);
    return { success: false, message: "Une erreur est survenue." };
  }
}

export async function verifyOrderPayment(previousState, formData) {
  try {
    const orderId = formData.get("order_id");

    if (
      typeof orderId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(orderId)
    ) {
      return { success: false, message: "Identifiant invalide." };
    }

    const { authorized, supabase } = await verifyAdmin();

    if (!authorized || !supabase) {
      return { success: false, message: "Accès non autorisé." };
    }

    const secret = process.env.SASAPAY_SECRET_KEY;

    if (!secret) {
      return { success: false, message: "Configuration SasPay manquante." };
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError || !order) {
      return { success: false, message: "Commande introuvable." };
    }

    if (!order.saspay_checkout_session_id) {
      return { success: false, message: "Aucune session de paiement disponible." };
    }

    if (order.payment_status === "paid") {
      revalidatePath("/admin/dashboard");
      return { success: true, message: "Paiement déjà confirmé." };
    }

    const headers = {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json"
    };

    const sessionResponse = await fetch(
      `https://api.saspay.me/api/v1/checkout-sessions/${encodeURIComponent(order.saspay_checkout_session_id)}/status/`,
      { method: "GET", headers, cache: "no-store" }
    );

    if (!sessionResponse.ok) {
      return {
        success: false,
        message: "Impossible de vérifier le paiement auprès de SasPay."
      };
    }

    const sessionResult = await sessionResponse.json();
    const session = sessionResult?.data ?? sessionResult;

    if (
      session.id !== order.saspay_checkout_session_id ||
      session.status !== "PAID" ||
      session.transaction_status !== "SUCCESS" ||
      !session.transaction_id
    ) {
      revalidatePath("/admin/dashboard");
      return { success: false, message: "Paiement toujours en attente." };
    }

    const transactionResponse = await fetch(
      `https://api.saspay.me/api/v1/transactions/${encodeURIComponent(session.transaction_id)}/`,
      { method: "GET", headers, cache: "no-store" }
    );

    if (!transactionResponse.ok) {
      return {
        success: false,
        message: "Impossible de vérifier les détails de la transaction."
      };
    }

    const transactionResult = await transactionResponse.json();
    const transaction = transactionResult?.data ?? transactionResult;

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
      return {
        success: false,
        message: "Les informations du paiement ne correspondent pas à la commande."
      };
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
      return {
        success: false,
        message: "Impossible de confirmer le paiement."
      };
    }

    revalidatePath("/admin/dashboard");

    return { success: true, message: "Paiement confirmé." };
  } catch (error) {
    console.error("verifyOrderPayment error:", error);
    return {
      success: false,
      message: "Une erreur est survenue pendant la vérification."
    };
  }
}
