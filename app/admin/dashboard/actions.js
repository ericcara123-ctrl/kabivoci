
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

  const { data, error } = await supabase
    .from("orders")
    .update({
      status,
      updated_at: new Date().toISOString()
    })
    .eq("id", orderId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("ERREUR SUPABASE MODIFICATION COMMANDE :", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint
    });

    throw new Error("Impossible de modifier la commande.");
  }

  if (!data) {
    console.error("Aucune commande modifiée :", orderId);
    throw new Error("Commande introuvable ou modification non autorisée.");
  }

  revalidatePath("/admin/dashboard");
}
