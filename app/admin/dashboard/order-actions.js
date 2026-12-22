
"use client";

import { useActionState } from "react";
import {
  setOrderStatus,
  verifyOrderPayment
} from "./actions";

const initialState = {
  success: null,
  message: ""
};

export default function OrderActions({
  orderId,
  paymentStatus,
  hasSession,
  status
}) {
  const [paymentState, paymentAction, paymentPending] =
    useActionState(verifyOrderPayment, initialState);

  const [statusState, statusAction, statusPending] =
    useActionState(setOrderStatus, initialState);

  const buttonStyle = {
    padding: "14px 18px",
    border: "none",
    borderRadius: "8px",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer"
  };

  return (
    <div style={{ marginTop: "16px" }}>
      {paymentStatus !== "paid" && hasSession && (
        <form action={paymentAction}>
          <input type="hidden" name="order_id" value={orderId} />

          <button
            type="submit"
            disabled={paymentPending}
            style={{
              ...buttonStyle,
              width: "100%",
              background: "#1456d9",
              opacity: paymentPending ? 0.6 : 1
            }}
          >
            {paymentPending
              ? "Vérification en cours..."
              : "Vérifier le paiement SasPay"}
          </button>
        </form>
      )}

      {paymentStatus !== "paid" && !hasSession && (
        <p style={{ color: "#b45309" }}>
          Aucune session de paiement disponible.
        </p>
      )}

      {paymentState.message && (
        <p
          role="status"
          style={{
            color: paymentState.success ? "#15803d" : "#b45309",
            fontWeight: "bold"
          }}
        >
          {paymentState.message}
        </p>
      )}

      {status !== "completed" && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            marginTop: "18px"
          }}
        >
          <form action={statusAction}>
            <input type="hidden" name="order_id" value={orderId} />
            <input
              type="hidden"
              name="status"
              value="in_progress"
            />

            <button
              type="submit"
              disabled={statusPending}
              style={{
                ...buttonStyle,
                background: "#2563eb",
                opacity: statusPending ? 0.6 : 1
              }}
            >
              En cours
            </button>
          </form>

          <form action={statusAction}>
            <input type="hidden" name="order_id" value={orderId} />
            <input
              type="hidden"
              name="status"
              value="completed"
            />

            <button
              type="submit"
              disabled={statusPending}
              style={{
                ...buttonStyle,
                background: "#15803d",
                opacity: statusPending ? 0.6 : 1
              }}
            >
              Terminée
            </button>
          </form>
        </div>
      )}

      {statusState.message && (
        <p
          role="status"
          style={{
            color: statusState.success ? "#15803d" : "#b45309",
            fontWeight: "bold",
            marginTop: "12px"
          }}
        >
          {statusState.message}
        </p>
      )}
    </div>
  );
}
