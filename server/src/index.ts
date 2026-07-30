import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

import serverConfig from "./config/serverConfig.js";
import roomHandler from "./handlers/room.Handlers.js";

const app = express();
app.use(cors);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`[Socket] user connected: ${socket.id}`);
  roomHandler(socket);

  socket.on("disconnect", () => {
    console.log(`[Socket] user disconnected: ${socket.id}`);
  });
});

server.listen(serverConfig.PORT, () => {
  console.log(`Server is running on port ${serverConfig.PORT}`);
});
