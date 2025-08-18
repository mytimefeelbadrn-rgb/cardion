import express from 'express';
import crypto from 'crypto';
import fetch from 'node-fetch';

const router = express.Router();

// In-memory store for processed orders (use database in production)
const processedOrders = new Set();

/**
 * Verify Heleket webhook signature
 */
function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload, 'utf8')
    .digest('hex');
  
  const providedSignature = signature.replace('sha256=', '');
  
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, 'hex'),
    Buffer.from(providedSignature, 'hex')
  );
}

/**
 * Send Telegram notification
 */
async function sendTelegramNotification(orderData) {
  try {
    const { card_brand, amount_usd, buyer_email, buyer_telegram, tx_signature, session_id } = orderData;
    
    const message = `🎁 New Cardion Order!

Brand: ${card_brand}
Amount: $${amount_usd} USD
Customer: @${buyer_telegram}
Email: ${buyer_email}
Session: ${session_id}
TX: ${tx_signature}

Time: ${new Date().toLocaleString()}`;

    const botToken = process.env.BOT_TOKEN || '7205954421:AAFMRsTQqkFprt7Rce470LLbVSH5S6bkE9s';
    const ownerId = process.env.OWNER_ID || '7721517234';
    
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: ownerId,
        text: message,
        parse_mode: 'HTML'
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Telegram API error:', response.status, errorData);
      return { success: false, error: 'Failed to send Telegram notification' };
    }

    console.log('Telegram notification sent successfully');
    return { success: true };

  } catch (error) {
    console.error('Telegram notification error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send email notification (fallback)
 */
async function sendEmailNotification(orderData) {
  // TODO: Implement email notification as fallback
  // For now, just log the attempt
  console.log('Email notification fallback for order:', orderData.session_id);
  return { success: true };
}

/**
 * POST /api/webhook
 * Handle Heleket webhook events
 */
router.post('/', async (req, res) => {
router.post('/', (req, res) => {
  res.status(200).json({ received: true });
});
});

/**
 * GET /api/webhook (for testing)
 */
router.get('/', (req, res) => {
  res.json({
    message: 'Heleket webhook endpoint',
    status: 'active',
    processed_orders: processedOrders.size
  });
});

export default router; 