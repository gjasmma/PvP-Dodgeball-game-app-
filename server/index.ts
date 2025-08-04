import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

const players = new Map<string, { x: number; y: number }>();

io.on("connection", (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
    players.set(socket.id, { x: 100, y: 100 });

    // Send other players to new player
    const clients = Array.from(io.sockets.adapter.rooms.get(roomId) || []);
    clients.forEach((clientId) => {
      if (clientId !== socket.id) {
        const state = players.get(clientId);
        if (state) {
          socket.emit("playerUpdate", {
            id: clientId,
            x: state.x,
            y: state.y,
          });
        }
      }
    });
  });

  socket.on("playerMove", (pos) => {
    const rooms = Array.from(socket.rooms).slice(1); // skip own ID
    players.set(socket.id, pos);
    for (const room of rooms) {
      socket.to(room).emit("playerUpdate", {
        id: socket.id,
        x: pos.x,
        y: pos.y,
      });
    }
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    io.emit("playerDisconnected", socket.id);
  });
});
