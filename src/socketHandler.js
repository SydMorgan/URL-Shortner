import { WebSocketServer, WebSocket } from "ws";
import { ACK_TIMEOUT } from "./constants/index.js";

const clients = new Map();
const messageQueue = new Map();
const pendingMessages = new Map();

export const setupWebSocket = (server) => {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    let clientId;

    ws.on("message", (message) => {
      try {
        const data = JSON.parse(message);
        if (data.type === "listen") {
          clientId = data.clientId;
          clients.set(clientId, ws);
          console.log(`Client [${clientId}] - Listening`);

          sendQueuedMessages(clientId);
        } else if (data.type === "ack") {
          console.log(`Client [${clientId}] - Acknowledged`);
          
          if (pendingMessages.has(clientId)) {
            pendingMessages.delete(clientId);
          }
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    });

    ws.on("close", () => {
      if (clientId) {
        clients.delete(clientId);
        messageQueue.delete(clientId);
        pendingMessages.delete(clientId);
        console.log(`Client [${clientId}] - Disconnected`);
      }
    });

    ws.on("error", (error) => {
      console.error(`WebSocket error for client ${clientId}:`, error);
    });
  });
};

export const sendToClient = (clientId, data) => {
  const client = clients.get(clientId);
  
  if (!client) {
    if (!messageQueue.has(clientId)) {
      messageQueue.set(clientId, []);
    }
    messageQueue.get(clientId).push(data);
    console.log(`Client offline, message queued.`);
    return false;
  }

  if (client.readyState === WebSocket.OPEN) {
    try {
      client.send(JSON.stringify(data));
      console.log(`Message sent to client.`);

      if (!pendingMessages.has(clientId)) {
        pendingMessages.set(clientId, []);
      }

      const pendingMessage = {
        data,
        timestamp: Date.now()
      };

      setupRetryMechanism(clientId, data, pendingMessage);

      return true;
    } catch (error) {
      console.error(`Error sending message to client ${clientId}:`, error);
      return false;
    }
  } else {
    // Connection not ready, queue message
    if (!messageQueue.has(clientId)) {
      messageQueue.set(clientId, []);
    }
    messageQueue.get(clientId).push(data);
    console.log(`Client connection not ready, message queued`);
    return false;
  }
};

const setupRetryMechanism = (clientId, data, pendingMessage) => {
  setTimeout(() => {
    const pendingList = pendingMessages.get(clientId);
    if (pendingList) {
      const messageIndex = pendingList.findIndex(
        (msg) => msg.data === data && msg.timestamp === pendingMessage.timestamp
      );

      if (messageIndex !== -1) {
        console.log(`No acknowledgment from client for message, retrying...`);
        // Remove the old message and retry
        pendingList.splice(messageIndex, 1);
        sendToClient(clientId, data);
      }
    }
  }, ACK_TIMEOUT);
};

const sendQueuedMessages = (clientId) => {
  const qMessages = messageQueue.get(clientId);
  if (qMessages && qMessages.length > 0) {
    qMessages.forEach((message) => {
      sendToClient(clientId, message);
    });
    messageQueue.delete(clientId);
  }
};