
import { createSupabaseServerClient } from "./supabase-server.js";

export async function verifyAdmin() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      authorized: false,
      user: null,
      supabase: null
    };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return {
      authorized: false,
      user,
      supabase: null
    };
  }

  return {
    authorized: true,
    user,
    supabase
  };
}
