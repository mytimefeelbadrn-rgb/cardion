import express from 'express';
import fetch from 'node-fetch';

const router = express.Router();

// In-memory store for order status (use database in production)
const orderStatuses = new Map();

/**
 * Get session details from Heleket (optional)
 */
async function getHeleket_Session(sessionId) {
  try {
    const response = await fetch(`https://api.heleket.com/v1/checkout/sessions/${sessionId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.HELEKET_SECRET || 'WW0KQqx6r3iFToi11O7ucvlDbCAvFM7G8BP8cUn6q89y3lEX1F0ZJ2SjBliXserTSNhrkteVf4Gr9SBAUmEPVWkm1wmaAQRIW177QoKPvpS09ZRg7HsqnE8ca77wodHb'}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      console.error('Heleket session fetch error:', response.status);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching Heleket session:', error);
    return null;
  }
}

/**
 * GET /api/order-status
 * Get order fulfillment status for a session
 */
router.get('/', async (req, res) => {
  try {
    const { session_id } = req.query;

    if (!session_id) {
      return res.status(400).json({
        error: 'Missing session_id parameter'
      });
    }

    // Check if we have local order status
    const localStatus = orderStatuses.get(session_id);
    
    if (localStatus) {
      return res.json({
        session_id,
        status: localStatus.status,
        order_data: localStatus.order_data,
        gift_card_code: localStatus.gift_card_code,
        updated_at: localStatus.updated_at
      });
    }

    // If no local status, check with Heleket
    const heleket_Session = await getHeleket_Session(session_id);
    
    if (!heleket_Session) {
      return res.status(404).json({
        error: 'Session not found',
        session_id
      });
    }

    // Determine status based on Heleket session
    let status = 'pending';
    let order_data = null;
    let gift_card_code = null;

    if (heleket_Session.status === 'completed' || heleket_Session.payment_status === 'succeeded') {
      status = 'paid';
      order_data = {
        card_brand: heleket_Session.metadata?.card_brand,
        amount_usd: heleket_Session.amount_usd,
        buyer_email: heleket_Session.metadata?.buyer_email,
        buyer_telegram: heleket_Session.metadata?.buyer_telegram,
        tx_signature: heleket_Session.tx_signature
      };

      // In a real implementation, you would:
      // 1. Check if gift card has been generated/sent
      // 2. Return actual gift card code when available
      // For demo purposes, we'll simulate this
      if (Math.random() > 0.7) { // 30% chance it's ready (simulate processing time)
        status = 'fulfilled';
        gift_card_code = `GC-${session_id.slice(-8).toUpperCase()}-${Date.now().toString().slice(-6)}`;
      }
    } else if (heleket_Session.status === 'failed' || heleket_Session.payment_status === 'failed') {
      status = 'failed';
    }

    // Cache the status locally
    orderStatuses.set(session_id, {
      status,
      order_data,
      gift_card_code,
      updated_at: new Date().toISOString()
    });

    res.json({
      session_id,
      status,
      order_data,
      gift_card_code,
      updated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Order status error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Failed to get order status'
    });
  }
});

/**
 * POST /api/order-status
 * Update order status (internal use by webhook)
 */
router.post('/', async (req, res) => {
  try {
    const { session_id, status, order_data, gift_card_code } = req.body;

    if (!session_id || !status) {
      return res.status(400).json({
        error: 'Missing required fields: session_id, status'
      });
    }

    // Update order status
    orderStatuses.set(session_id, {
      status,
      order_data: order_data || null,
      gift_card_code: gift_card_code || null,
      updated_at: new Date().toISOString()
    });

    console.log('Order status updated:', session_id, status);

    res.json({
      success: true,
      session_id,
      status,
      updated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Order status update error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Failed to update order status'
    });
  }
});

/**
 * Server-Sent Events endpoint for real-time order updates
 */
router.get('/stream/:session_id', (req, res) => {
  const { session_id } = req.params;

  // Set up SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });

  // Send initial status
  const sendStatus = () => {
    const status = orderStatuses.get(session_id);
    if (status) {
      res.write(`data: ${JSON.stringify({
        session_id,
        ...status
      })}\n\n`);
      
      // Close connection if order is fulfilled or failed
      if (status.status === 'fulfilled' || status.status === 'failed') {
        res.end();
        return;
      }
    }
  };

  // Send initial status
  sendStatus();

  // Poll for updates every 5 seconds
  const interval = setInterval(sendStatus, 5000);

  // Clean up on client disconnect
  req.on('close', () => {
    clearInterval(interval);
    res.end();
  });

  // Auto-close after 5 minutes
  setTimeout(() => {
    clearInterval(interval);
    res.end();
  }, 5 * 60 * 1000);
});

export default router; 