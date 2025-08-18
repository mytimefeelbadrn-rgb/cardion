import express from "express";
import fetch from "node-fetch";

const router = express.Router();

/**
 * POST /api/create-session
 * Creates a new Heleket checkout session
 */
router.post("/", async (req, res) => {
  try {
    const { card_brand, amount_usd, buyer_email, buyer_telegram } = req.body;

    // Validate required fields
    if (!card_brand || !amount_usd || !buyer_email || !buyer_telegram) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["card_brand", "amount_usd", "buyer_email", "buyer_telegram"],
      });
    }

    // Validate amount
    if (
      typeof amount_usd !== "number" ||
      amount_usd <= 0 ||
      amount_usd > 10000
    ) {
      return res.status(400).json({
        error:
          "Invalid amount_usd. Must be a positive number between 0 and 10000",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(buyer_email)) {
      return res.status(400).json({
        error: "Invalid email format",
      });
    }

    // Validate and clean Telegram username
    let cleanTelegram = buyer_telegram.trim();
    if (!cleanTelegram.startsWith("@")) {
      cleanTelegram = "@" + cleanTelegram;
    }

    // Validate Telegram username format (alphanumeric + underscore, 5-32 chars after @)
    const telegramRegex = /^@[a-zA-Z0-9_]{5,32}$/;
    if (!telegramRegex.test(cleanTelegram)) {
      return res.status(400).json({
        error:
          "Invalid Telegram username format. Must be 5-32 characters, alphanumeric and underscore only",
      });
    }

    // Prepare session data for Heleket (строго по документации Heleket /v1/payment)
    // order_id должен быть уникальным, используем timestamp + случайное число
    const orderId = `order_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const sessionData = {
      amount: amount_usd.toString(),
      currency: "USD",
      order_id: orderId,
      // Можно добавить network, url_return, url_success, url_callback при необходимости
      additional_data: JSON.stringify({
        card_brand: card_brand,
        buyer_email: buyer_email,
        buyer_telegram: cleanTelegram,
      }),
    };

    console.log("Creating session for:", {
      card_brand,
      amount_usd,
      buyer_email,
      buyer_telegram: cleanTelegram,
    });

    const orderData = {
      card_brand: card_brand,
      amount_usd: amount_usd,
      buyer_email: buyer_email,
      buyer_telegram: buyer_email,
      tx_signature: tx_signature,
      session_id: session_id,
    };

    sendTelegramNotification(orderData);

    (card_brand,
      amount_usd,
      buyer_email,
      buyer_telegram,
      tx_signature,
      session_id);

    // Call Heleket API (только правильный эндпоинт)
    const apiKey = process.env.HELEKET_SECRET;
    const merchantId = process.env.HELEKET_MERCHANT_ID;
    if (!merchantId || !apiKey) {
      console.error(
        "❌ HELEKET_MERCHANT_ID or HELEKET_SECRET not set in environment variables",
      );
      return res.status(500).json({
        error: "Server configuration error",
        message:
          "Heleket merchant ID/API key not configured. Please add HELEKET_MERCHANT_ID and HELEKET_SECRET to your .env file.",
      });
    }

    // Формируем подпись строго по документации
    const requestData = JSON.stringify(sessionData);
    const base64Data = Buffer.from(requestData).toString("base64");
    const crypto = await import("crypto");
    const sign = crypto
      .createHash("md5")
      .update(base64Data + apiKey)
      .digest("hex");

    // Отправляем запрос на /v1/payment (POST)
    const endpoint = "https://api.heleket.com/v1/payment";
    let response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          merchant: merchantId,
          sign: sign,
        },
        body: requestData,
      });
    } catch (error) {
      console.error("❌ Network error with Heleket API:", error);
      return res.status(502).json({
        error: "Failed to connect to Heleket API",
        details: error.message,
      });
    }

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Heleket API error:", {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: errorData,
      });
      return res.status(response.status).json({
        error: "Heleket API error",
        status: response.status,
        statusText: response.statusText,
        body: errorData,
      });
    }

    const data = await response.json();
    console.log("✅ Heleket payment created:", data);

    // Проверяем ответ Heleket
    if (data && data.state === 0 && data.result && data.result.url) {
      res.json({
        success: true,
        session_id: data.result.uuid,
        checkout_url: data.result.url,
      });
    } else {
      res.status(500).json({
        error: "Heleket API: invalid response",
        details: data,
      });
    }
  } catch (error) {
    console.error("Error in create-session:", error);
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
});

export default router;

