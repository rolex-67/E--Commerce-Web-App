import React from "react";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

const PayPalButton = ({ amount, onSuccess, onError }) => {
  // FIX: Automatically get Client ID from env if not passed as prop
  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;

  if (!clientId) {
    return (
      <div className="text-red-500 p-2 border border-red-300 rounded bg-red-50">
        Error: Missing PayPal Client ID. Check your .env file.
      </div>
    );
  }

  return (
    <PayPalScriptProvider
      options={{
        "client-id": clientId,
        currency: "USD", // FIX: Use USD for Sandbox testing to avoid INR restrictions
        intent: "capture",
      }}
    >
      <PayPalButtons
        style={{ 
            layout: "vertical",
            color: "gold",
            shape: "rect",
            label: "paypal"
        }}
        createOrder={(data, actions) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  // FIX: Ensure value is a string with 2 decimal places
                  value: parseFloat(amount).toFixed(2),
                },
              },
            ],
          });
        }}
        onApprove={async (data, actions) => {
          try {
            const details = await actions.order.capture();
            console.log("Transaction completed by " + details.payer.name.given_name);
            // Pass details back to parent component
            if (onSuccess) onSuccess(details);
          } catch (error) {
            console.error("PayPal Capture Error:", error);
            if (onError) onError(error);
          }
        }}
        onError={(err) => {
          console.error("PayPal Button Error:", err);
          if (onError) onError(err);
        }}
      />
    </PayPalScriptProvider>
  );
};

export default PayPalButton;