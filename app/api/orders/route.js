
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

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
      if (body[field] === undefined || body[field] === null || body[field] === "") {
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
    const paymentMethods = ["Orange Money", "MTN MoMo", "Wave"];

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

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false }
    });

    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: customerName,
        customer_phone: customerPhone,
        operator: body.operator,
        service: body.service,
        recipient_phone: recipientPhone,
        amount,
        payment_method: body.payment_method,
        payment_reference: body.payment_reference
          ? String(body.payment_reference).trim().slice(0, 100)
          : null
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

    return NextResponse.json(
      {
        success: true,
        order_number: data.order_number,
        message: "Votre demande a été enregistrée."
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Request error:", error.message);
    return NextResponse.json(
      { error: "Une erreur est survenue." },
      { status: 500 }
    );
  }
}
