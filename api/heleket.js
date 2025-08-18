import express from 'express';
import axios from 'axios';

const router = express.Router();

// Create Heleket payment session
router.post('/create', async (req, res) => {
  try {
    const { amount, currency, orderId, successUrl, cancelUrl, customer } = req.body;
    const response = await axios.post(
      'https://api.heleket.com/v1/payments',
      {
        amount,
        currency,
        order_id: orderId,
        success_url: successUrl,
        cancel_url: cancelUrl,
        customer,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HELEKET_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Heleket payment error', details: error?.response?.data || error.message });
  }
});

export default router;
