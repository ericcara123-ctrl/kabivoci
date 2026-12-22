
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;
const sasPaySecret = process.env.SASAPAY_SECRET_KEY;

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;

const ADMIN_EMAIL = "ericcara123@icloud.com";
const SASPAY_CUSTOMER_EMAIL = "ericcara123@icloud.com";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

export async function POST(request) {
  let supabase;

  try {
    if (!supabaseUrl || !supabaseKey || !sasPaySecret) {
      return NextResponse.json(
        { error: "Configuration serveur manquante." },
        { status: 500 }
      );
    }

    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false }
    });

    const body = await request.json();

    const required = [
      "customer_name",
      "customer_phone",
      "operator",
      "service",
      "recipient_phone",
      "amount"
    ];

    for (const field of required) {
      if (
        body[field] === undefined ||
        body[field] === null ||
        body[field] === ""
      ) {
        return NextResponse.json(
          { error: "Veuillez remplir tous les champs obligatoires." },
          { status: 400 }
        );
      }
    }

    const customerName = String(body.customer_name).trim();
    const customerPhone = String(body.customer_phone).trim();
    const recipientPhone = String(body.recipient_phone).trim();
    const amount = Number(body.amount);

    if (
      customerName.length < 2 ||
      customerName.length > 80 ||
      !/^[0-9+ ]{8,20}$/.test(customerPhone) ||
      !/^[0-9+ ]{8,20}$/.test(recipientPhone) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > 1000000
    ) {
      return NextResponse.json(
        { error: "Certaines informations sont invalides." },
        { status: 400 }
      );
    }

    const operators = ["Orange", "MTN", "Moov"];

    const services = [
      "Transfert d unités",
      "Achat de crédit",
      "Forfait Internet",
      "Souscription"
    ];

    if (
      !operators.includes(body.operator) ||
      !services.includes(body.service)
    ) {
      return NextResponse.json(
        { error: "Option non autorisée." },
        { status: 400 }
      );
    }

    // 1. Enregistrer la commande
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_name: customerName,
        customer_phone: customerPhone,
        operator: body.operator,
        service: body.service,
        recipient_phone: recipientPhone,
        amount,
        payment_method: "SasPay",
        payment_status: "unpaid"
      })
      .select("id, order_number")
      .single();

    if (orderError) {
      console.error("Order creation error:", orderError.message);

      return NextResponse.json(
        { error: "Impossible d'enregistrer la commande." },
        { status: 500 }
      );
    }

    // 2. Créer la session de paiement SasPay
    const sasPayResponse = await fetch(
      "https://api.saspay.me/api/v1/checkout-sessions/",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sasPaySecret}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: amount.toFixed(2),
          currency: "XOF",
          customer_email: SASPAY_CUSTOMER_EMAIL,
          customer_name: customerName,
          customer_phone: customerPhone,
          country: "CI",
          description: `Commande KAVIBO #${order.order_number}`,
          metadata: {
            order_id: order.id,
            order_number: String(order.order_number)
          }
        })
      }
    );

    const sasPayResult = await sasPayResponse.json();

    // SasPay place les informations dans data
    const sasPayData = sasPayResult?.data;

    if (
      !sasPayResponse.ok ||
      sasPayResult?.success !== true ||
      !sasPayData?.checkout_url ||
      !sasPayData?.id
    ) {
      console.error("SasPay checkout error:", sasPayResult);

      await supabase
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("id", order.id);

      return NextResponse.json(
        { error: "Impossible de créer le paiement. Réessayez plus tard." },
        { status: 502 }
      );
    }

    // 3. Enregistrer les informations de paiement
    const { error: updateError } = await supabase
      .from("orders")
      .update({
        saspay_checkout_session_id: String(sasPayData.id),
        saspay_checkout_url: sasPayData.checkout_url
      })
      .eq("id", order.id);

    if (updateError) {
      console.error("Checkout save error:", updateError.message);

      return NextResponse.json(
        { error: "Impossible d'enregistrer la session de paiement." },
        { status: 500 }
      );
    }

    // 4. Notification à l'administrateur uniquement
    if (RESEND_API_KEY && RESEND_FROM_EMAIL) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: RESEND_FROM_EMAIL,
            to: [ADMIN_EMAIL],
            subject: `Nouvelle commande KAVIBO #${order.order_number}`,
            html: `
              <div style="font-family:Arial,sans-serif;padding:20px">
                <h2>Nouvelle commande KAVIBO</h2>
                <p><strong>Numéro :</strong> ${escapeHtml(order.order_number)}</p>
                <p><strong>Client :</strong> ${escapeHtml(customerName)}</p>
                <p><strong>Téléphone :</strong> ${escapeHtml(customerPhone)}</p>
                <p><strong>Opérateur :</strong> ${escapeHtml(body.operator)}</p>
                <p><strong>Service :</strong> ${escapeHtml(body.service)}</p>
                <p><strong>Bénéficiaire :</strong> ${escapeHtml(recipientPhone)}</p>
                <p><strong>Montant :</strong> ${amount.toLocaleString("fr-FR")} FCFA</p>
                <p><strong>Paiement :</strong> En attente via SasPay</p>
              </div>
            `
          })
        });
      } catch (emailError) {
        console.error("Admin email error:", emailError);
      }
    }

    // 5. Retourner le lien de paiement au formulaire
    return NextResponse.json(
      {
        success: true,
        order_number: order.order_number,
        checkout_url: sasPayData.checkout_url,
        message: "Commande enregistrée. Procédez au paiement."
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Order request error:", error);

    return NextResponse.json(
      { error: "Une erreur est survenue lors de la commande." },
      { status: 500 }
    );
  }
}
