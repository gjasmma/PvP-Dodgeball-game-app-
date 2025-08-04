import { io } from "socket.io-client";

const socket = io("http://localhost:3000"); // Adjust to your backend

export function joinRoom(room) {
  socket.emit("joinRoom", room);
}

export default socket;
