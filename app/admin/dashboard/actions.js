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

  const { error } = await supabase
    .from("orders")
    .update({
      status,
      updated_at: new Date().toISOString()
    })
    .eq("id", orderId);

  if (error) {
    throw new Error("Impossible de modifier la commande.");
  }

  revalidatePath("/admin/dashboard");
}
