import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Import API routes
import createSessionRoute from './api/create-session.js';
import webhookRoute from './api/webhook.js';
import orderStatusRoute from './api/order-status.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://api.fontshare.com", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://api.fontshare.com", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.heleket.com", "https://api.telegram.org"],
      frameSrc: ["https://pay.heleket.com"]
    }
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://cardion.fun',
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use('/api/webhook', express.raw({ type: 'application/json' })); // Raw body for webhook signature verification
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('.', {
  index: 'index.html',
  extensions: ['html']
}));

// API Routes
app.use('/api/create-session', createSessionRoute);
app.use('/api/webhook', webhookRoute);
app.use('/api/order-status', orderStatusRoute);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Catch-all handler for SPA routing
app.get('*', (req, res) => {
  // Check if it's an API route that doesn't exist
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  
  // For all other routes, serve the appropriate HTML file or 404
  const htmlFiles = ['index.html', 'catalog.html', 'how-it-works.html', 'faq.html', 'contact.html', 'success.html', 'cancel.html'];
  const requestedFile = req.path.substring(1) || 'index.html';
  
  if (htmlFiles.includes(requestedFile)) {
    res.sendFile(path.join(__dirname, requestedFile));
  } else {
    res.sendFile(path.join(__dirname, '404.html'));
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (req.path.startsWith('/api/')) {
    res.status(500).json({ 
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
  } else {
    res.status(500).sendFile(path.join(__dirname, '404.html'));
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Cardion server running on port ${PORT}`);
  console.log(`📱 Frontend: ${process.env.FRONTEND_URL || 'https://cardion.fun'}`);
  console.log(`🔗 API Health: https://cardion.fun/api/health`);
}); 