# URL Shortener Server

A clean, organized URL shortening service with WebSocket communication.

## Features

- **Clean Architecture**: Separated concerns (routes, controllers, services)
- **WebSocket Communication**: Real-time message delivery
- **Message Queuing**: Handles offline clients
- **Retry Mechanism**: Ensures message delivery
- **Async Operations**: Proper async/await handling

## Development

```bash
npm install
npm run dev
```

## API Endpoints

### POST `/url`
Shorten a URL.

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Success Response:**
```json
{
  "message": "Shortened URL will be sent via WebSocket.",
  "status": "sent"
}
```

```json
{
  "message": "Shortened URL will be sent via WebSocket when client reconnects.",
  "status": "queued"
}
```

### GET `/:code`
Get original URL from shortened code.

**Response:**
```json
{
  "url": "https://example.com"
}
```

## WebSocket Usage

1. **Connect:** `ws://localhost:3001`
2. **Listen for messages:**
   ```json
   {
     "type": "listen",
     "clientId": "client-1234567890-abc123" # USE the WEBSOCKET_CLIENT_ID from /constants/index.js
   }
   ```
3. **Receive shortened URL:**
   ```json
   {
     "shortenedURL": "http://localhost:3000/a2b345w68s"
   }
   ```
4. **Send acknowledgment:**
   ```json
   {
     "type": "ack"
   }
   ```
