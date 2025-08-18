# 🚀 Настройка Heleket API

## ✅ Текущий статус
- **API ключ**: ✅ Правильный и валидный
- **Merchant ID**: ✅ Найден и добавлен (`65ba087c-1d4f-4a58-b2df-8f1cc6b71ce0`)
- **Формат аутентификации**: ✅ Исправлен (MD5 подпись)
- **Домен верификация**: ✅ Meta-тег добавлен
- **Код интеграции**: ✅ Готов к работе
- **Нужно**: Активировать API в Heleket Dashboard

## 📋 Что нужно сделать

### 1. ✅ Активируйте API в Heleket Dashboard
1. Войдите в **личный кабинет Heleket**
2. Найдите раздел **"API"** или **"Интеграция"**
3. **Активируйте API** для вашего мерчанта
4. Подтвердите домен (meta-тег уже добавлен)

### 2. Создайте файл .env
Создайте файл `.env` в корне проекта:
```bash
# Heleket API Configuration
HELEKET_SECRET=WW0KQqx6r3iFToi11O7ucvlDbCAvFM7G8BP8cUn6q89y3lEX1F0ZJ2SjBliXserTSNhrkteVf4Gr9SBAUmEPVWkm1wmaAQRIW177QoKPvpS09ZRg7HsqnE8ca77wodHb
HELEKET_MERCHANT_ID=65ba087c-1d4f-4a58-b2df-8f1cc6b71ce0
HELEKET_WEBHOOK_SECRET=whsec_T5bPrGqM7DfJg2wL

# Telegram Bot Configuration
BOT_TOKEN=7205954421:AAFMRsTQqkFprt7Rce470LLbVSH5S6bkE9s
OWNER_ID=7721517234

# Server Configuration
PORT=3000
FRONTEND_URL=http://127.0.0.1:5500
```

### 3. Перезапустите сервер
```bash
npm start
```

### 4. Протестируйте
```bash
# Тест API
curl -X POST http://localhost:3000/api/create-session \
  -H "Content-Type: application/json" \
  -d '{
    "card_brand": "Xbox",
    "amount_usd": 25,
    "buyer_email": "test@example.com",
    "buyer_telegram": "@testuser"
  }'
```

## 🔧 Как работает аутентификация Heleket

```javascript
// 1. Подготавливаем данные
const requestData = JSON.stringify(sessionData);

// 2. Кодируем в base64
const base64Data = Buffer.from(requestData).toString('base64');

// 3. Создаем MD5 подпись
const sign = crypto.createHash('md5').update(base64Data + apiKey).digest('hex');

// 4. Отправляем с заголовками
headers: {
  'Content-Type': 'application/json',
  'merchant': merchantId,  // Ваш UUID
  'sign': sign            // MD5 подпись
}
```

## 📊 Ожидаемый результат

После добавления правильного Merchant UUID:
- ✅ Heleket API будет работать
- ✅ Checkout сессии будут создаваться
- ✅ Пользователи смогут платить через Heleket
- ✅ Webhooks будут приходить на ваш сервер

## ❓ Если что-то не работает

1. **401 "Merchant unknown"** → Проверьте Merchant UUID
2. **401 "Invalid signature"** → Проверьте API ключ
3. **405 Method Not Allowed** → Endpoint не поддерживает checkout (используется fallback)
4. **500 Server Error** → Проверьте формат данных

## 🎯 Готово!
После этих шагов Heleket интеграция будет полностью рабочей! 