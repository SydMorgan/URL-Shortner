import { set, get } from '../storage.js';
import { generateCode } from '../utils.js';
import { sendToClient } from '../socketHandler.js';
import { BASE_URL, WEBSOCKET_CLIENT_ID } from "../constants/index.js";

export const shortenURL = async (url) => {
  const code = generateCode();
  const shortenedURL = `${BASE_URL}/${code}`;

  await setOriginalURL(code, url);

  const messageSent = sendToClient(WEBSOCKET_CLIENT_ID, { shortenedURL });  
  if (messageSent) {
    return {
      message: "Shortened URL sent via WebSocket.",
      status: "sent",
    };
  } else {
    return {
      message: "Shortened URL will be sent via WebSocket when client reconnects.",
      status: "queued",
    };
  }
};

export const setOriginalURL = async (code, url) => {
  return await set(code, url);
};

export const getOriginalURL = async (code) => {
  return await get(code);
}; 
