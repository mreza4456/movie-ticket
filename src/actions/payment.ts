"use server";

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

// Misal: Rp15.000 = $1 (kurs statis)
const IDR_TO_USD_RATE = 15000;

export const getStripeClientSecret = async (amountInIdr: number) => {
  try {
    console.log("📩 Received amount (IDR):", amountInIdr);

    // Konversi ke USD
    const amountInUsd = amountInIdr / IDR_TO_USD_RATE;

    // Stripe butuh dalam cents (integer)
    const amountInCents = Math.round(amountInUsd * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: "usd",
      description: "Payment for CinemaXXI Movie Tickets",
      automatic_payment_methods: { enabled: true },
    });

    console.log("✅ PaymentIntent created:", paymentIntent.id);

    return {
      success: true,
      data: paymentIntent.client_secret,
    };
  } catch (error: any) {
    console.error("❌ Stripe error:", error.message);
    return {
      success: false,
      message: error.message,
    };
  }
};
