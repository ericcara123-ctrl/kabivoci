
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;

const ADMIN_EMAIL = "ericcara123@icloud.com";

export async function POST(request) {
  try {
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Configuration serveur manquante." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const required = [
      "customer_name",
      "customer_phone",
      "operator",
      "service",
      "recipient_phone",
      "amount",
      "payment_method"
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

    const paymentMethods = [
      "Orange Money",
      "MTN MoMo",
      "Wave"
    ];

    if (
      !operators.includes(body.operator) ||
      !services.includes(body.service) ||
      !paymentMethods.includes(body.payment_method)
    ) {
      return NextResponse.json(
        { error: "Option non autorisée." },
        { status: 400 }
      );
    }

    const supabase = createClient(
      supabaseUrl,
      supabaseKey,
      {
        auth: { persistSession: false }
      }
    );

    // 1. Enregistrement de la commande
    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: customerName,
        customer_phone: customerPhone,
        operator: body.operator,
        service: body.service,
        recipient_phone: recipientPhone,
        amount,
        payment_method: body.payment_method
      })
      .select("order_number")
      .single();

    if (error) {
      console.error("Order creation error:", error.message);

      return NextResponse.json(
        { error: "Impossible d'enregistrer la commande." },
        { status: 500 }
      );
    }

    // 2. Notification par e-mail à l'administrateur uniquement
    if (RESEND_API_KEY && RESEND_FROM_EMAIL) {
      try {
        const emailResponse = await fetch(
          "https://api.resend.com/emails",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${RESEND_API_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              from: RESEND_FROM_EMAIL,
              to: [ADMIN_EMAIL],
              subject: `Nouvelle commande KAVIBO #${data.order_number}`,
              html: `
                <div style="font-family:Arial,sans-serif;padding:20px">
                  <h2>Nouvelle commande KAVIBO</h2>
                  <p><strong>Numéro :</strong> ${data.order_number}</p>
                  <p><strong>Client :</strong> ${customerName}</p>
                  <p><strong>Téléphone :</strong> ${customerPhone}</p>
                  <p><strong>Opérateur :</strong> ${body.operator}</p>
                  <p><strong>Service :</strong> ${body.service}</p>
                  <p><strong>Bénéficiaire :</strong> ${recipientPhone}</p>
                  <p><strong>Montant :</strong> ${amount.toLocaleString("fr-FR")} FCFA</p>
                  <p><strong>Paiement :</strong> ${body.payment_method}</p>
                  <hr />
                  <p>Connectez-vous au tableau de bord KAVIBO pour traiter cette commande.</p>
                </div>
              `
            })
          }
        );

        if (!emailResponse.ok) {
          const errorText = await emailResponse.text();
          console.error("Resend email error:", errorText);
        }
      } catch (emailError) {
        console.error("Email sending error:", emailError);
      }
    } else {
      console.error("Configuration Resend manquante.");
    }

    // 3. Réponse au client : aucune confirmation par e-mail
    return NextResponse.json(
      {
        success: true,
        order_number: data.order_number,
        message: "Votre demande a été enregistrée."
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Request error:", error);

    return NextResponse.json(
      { error: "Une erreur est survenue." },
      { status: 500 }
    );
  }
}
