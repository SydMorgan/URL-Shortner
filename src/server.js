import express from "express";
import http from "http";
import cors from "cors";

import { setupWebSocket } from "./socketHandler.js";
import urlRoutes from "./routes/urlRoutes.js";
import { PORT } from "./constants/index.js";

const app = express();
const server = http.createServer(app);

setupWebSocket(server);

app.use(cors());
app.use(express.json());

app.use('/', urlRoutes);

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket available on ws://localhost:${PORT}`);
});
