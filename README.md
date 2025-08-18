# Cardion - Premium Digital Gift Cards with Crypto

A modern, crypto-native platform for purchasing digital gift cards using Solana USDC. Built with vanilla HTML, CSS, and JavaScript for optimal performance and accessibility.

## 🌟 Features

- **300 Premium Gift Cards** across gaming, streaming, food delivery, travel, retail, and lifestyle services
- **Heleket Integration** - Automated Solana USDC checkout with wallet connection
- **Real-time Verification** - Webhook-based payment confirmation
- **Instant Delivery** via Telegram and email notifications
- **Mobile-First Design** with responsive layouts and accessibility features
- **Zero Frontend Dependencies** - Pure vanilla JavaScript for maximum performance
- **Dark Theme** with midnight-black background and blue-violet accents

## 🎨 Design System

- **Typography**: Satoshi (body) + Crimson Text (headings)
- **Colors**: Midnight black (#0a0a0a) with blue-violet gradients
- **Animations**: Smooth transitions with `prefers-reduced-motion` support
- **Components**: Modular CSS with BEM methodology

## 🏗️ Architecture

### Multi-Page Structure
- `/index.html` - Hero landing page with value proposition
- `/catalog.html` - Interactive gift card browser with search/filter
- `/how-it-works.html` - Three-step process explanation
- `/faq.html` - Accordion FAQ section
- `/contact.html` - Contact form and support links
- `/legal/` - Terms and privacy pages
- `/404.html` - Friendly error page

### Core Components
- **Navbar** - Fixed navigation with mobile menu
- **Modal System** - Accessible payment flow
- **Gift Card Grid** - Responsive catalog with lazy loading
- **Payment Modal** - Two-step USDC verification process

## 🔧 Setup Instructions

### 1. Environment Configuration
Copy `env.example` to `.env` and update the values:

```bash
cp env.example .env
```

Update these required values:
- `HELEKET_SECRET` - Your Heleket secret key
- `HELEKET_WEBHOOK_SECRET` - Webhook signing secret
- `BOT_TOKEN` - Telegram bot token
- `OWNER_ID` - Your Telegram user ID
- `MERCHANT_ADDRESS` - Your Solana wallet address

### 2. Install Dependencies
```bash
npm install
```

### 3. Development Server
```bash
# Start the backend server
npm run dev

# Or for production
npm start
```

The server will run on port 3000 and serve both the API and static files.

### 4. Webhook Setup
For local development, use ngrok to expose your webhook:

```bash
# Install ngrok
npm install -g ngrok

# Expose your local server
ngrok http 3000

# Update Heleket dashboard with your ngrok webhook URL:
# https://your-ngrok-url.ngrok.io/api/webhook
```

### 5. Production Deployment
- Deploy to your server (Vercel, Railway, Heroku, etc.)
- Set environment variables in your hosting platform
- Configure Heleket webhook URL: `https://cardion.fun/api/webhook`
- Ensure HTTPS is enabled

## 🔐 Payment Flow

1. **Card Selection** - User browses catalog and clicks "Buy"
2. **Contact Info** - User provides Telegram username and email
3. **Heleket Checkout** - Redirects to Heleket for wallet connection
4. **Payment** - User approves USDC transfer in their wallet
5. **Webhook** - Heleket sends payment confirmation to backend
6. **Notification** - Instant Telegram alert to merchant
7. **Success Page** - User sees order status and gift card code

## 🛠️ Technical Stack

- **Frontend**: Vanilla HTML5, CSS3, ES6+ JavaScript
- **Backend**: Node.js + Express
- **Styling**: Custom CSS with CSS Variables and Grid/Flexbox
- **Fonts**: Satoshi (Fontshare) + Crimson Text (Google Fonts)
- **Icons**: Inline SVG for performance
- **APIs**: Heleket Checkout, Telegram Bot API
- **Payment**: Solana USDC via Heleket gateway

## 📱 Browser Support

- Chrome/Edge 88+
- Firefox 87+
- Safari 14+
- Mobile browsers with ES6 module support

## 🎯 Performance Features

- **Preloaded Fonts** - Critical typography resources
- **Lazy Loading** - Images load on demand
- **Module Bundling** - ES6 modules for code splitting
- **Optimized Assets** - SVG icons and minimal dependencies
- **Semantic HTML** - Proper landmarks and ARIA labels

## 🔒 Security Considerations

- **Client-Side Validation** - Input sanitization and format checking
- **HTTPS Only** - Secure transmission of sensitive data
- **No Private Keys** - Payment verification only, no wallet access
- **Rate Limiting** - Consider implementing on server-side

## 📞 Support

- **Telegram**: Primary customer support channel
- **Email**: Backup delivery method
- **GitHub**: Technical issues and contributions

## 📄 License

All rights reserved © 2025 Cardion

## 🧪 Testing Webhooks Locally

1. **Start your local server:**
   ```bash
   npm run dev
   ```

2. **Expose with ngrok:**
   ```bash
   ngrok http 3000
   ```

3. **Update Heleket webhook URL** in your dashboard:
   ```
   https://your-ngrok-url.ngrok.io/api/webhook
   ```

4. **Test webhook endpoint:**
   ```bash
   curl -X GET https://your-ngrok-url.ngrok.io/api/webhook
   ```

## 🏢 Available Brands (97 companies)

1. AMC Theatres
2. ASOS
3. Adidas
4. Airbnb
5. Amazon
6. American Eagle
7. Apple App Store
8. Apple Music
9. Applebee's
10. AutoZone
11. BP
12. Barnes & Noble
13. Bath & Body Works
14. Battle.net
15. Best Buy
16. Burger King
17. Chewy
18. Chipotle
19. Crate & Barrel
20. Crunchyroll
21. Dave & Buster's
22. Delta Air Lines
23. Discord Nitro
24. Disney+
25. Domino's
26. DoorDash
27. Dunkin'
28. Expedia
29. Fandango
30. Five Guys
31. Flightgift
32. Foot Locker
33. G2A Digital Marketplace
34. GameStop
35. Gap
36. Google Play
37. Groupon
38. Grubhub
39. H&M
40. Home Depot
41. Hotels.com
42. Hulu
43. IHOP
44. IKEA
45. Instacart
46. JCPenney
47. KFC
48. Kohl's
49. Lowe's
50. Lyft
51. Macy's
52. McDonald's
53. Meta Quest
54. Netflix
55. Nexon Karma Koin
56. Nike
57. Nintendo eShop
58. Nordstrom
59. Old Navy
60. Olive Garden
61. Panda Express
62. Paramount+
63. PetSmart
64. Phillips 66
65. Pizza Hut
66. PlayStation Store
67. Razer Gold
68. Regal Cinemas
69. Riot Games
70. Roblox
71. Shake Shack
72. Shell
73. Southwest Airlines
74. Spafinder
75. Spotify
76. Starbucks
77. Steam
78. StubHub
79. Subway
80. Target
81. Texas Roadhouse
82. The Ritz-Carlton
83. Topgolf
84. Turo
85. Twitch
86. Uber
87. Uber Eats
88. Ulta Beauty
89. Valorant
90. Victoria's Secret
91. Visa Gift Card
92. Walgreens
93. Walmart
94. Wayfair
95. Xbox
96. Xbox Game Pass Ultimate
97. eBay

## 🖼️ Gift Card Images

These 52 image files are already included in the project root:

```
adidas-usa.webp
airbnb-usa.webp
amazon_com-usa.webp
amc-theatres-usa.webp
apple-music-mexico.webp
best-buy-usa.webp
bp-australia.webp
burger-king-usa.webp
chipotle-usa.webp
crunchyroll-france.webp
delta-air-lines-usa.webp
discord-usa.webp
disney-usa.webp
dominos-usa.webp
doordash-usa.webp
dunkin-donuts-usa.webp
ebay-usa.webp
fandango-usa.webp
gamestop-usa.webp
global-hotel-card-usa.webp
google-play-usa.webp
grubhub-usa.webp
hotels_com-usa.webp
hulu-plus-usa.webp
kfc-usa.webp
lowe_s-usa.webp
lyft-usa.webp
macys-usa.webp
mcdonalds-el-salvador.webp
netflix-usa.webp
nike-usa.webp
nintendo-usa.webp
pizza-hut-honduras.webp
riot-access-usa.webp
roblox-usa.webp
shell-usa.webp
sony-playstation-usa.webp
southwest-airlines-usa.webp
spafinder-usa.webp
spotify-usa.webp
starbucks-usa.webp
steam-usa.webp
subway-usa.webp
target-usa.webp
the-home-depot-usa.webp
twitch-usa.webp
uber-eats-usa.webp
uber-usa.webp
ulta-beauty-usa.webp
virtual-prepaid-visa-usa.webp
walmart-usa.webp
xbox-live-usa.webp
```

**Image specifications:**
- Format: WebP for optimal performance
- Size: 360x216px (5:3 aspect ratio)
- Style: Clean, modern brand logos
- Quality: High resolution for crisp display

## 📋 API Endpoints

- `POST /api/create-session` - Create Heleket checkout session
- `POST /api/webhook` - Handle Heleket payment events
- `GET /api/order-status` - Get order fulfillment status
- `GET /api/order-status/stream/:session_id` - Server-sent events for real-time updates
- `GET /api/health` - Health check endpoint

---

**Note**: This is a complete, production-ready implementation with Heleket integration. Set up your environment variables and deploy to start accepting USDC payments for digital gift cards. 