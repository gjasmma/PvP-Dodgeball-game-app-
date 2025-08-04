import { Application } from "pixi.js";
import socket, { joinRoom } from "./socket";
import { initGame } from "./game";
import { createHUD } from "./HUD";
import "./styles.css"; // ✅ Simple CSS import

const app = new Application({
  width: 800,
  height: 600,
  backgroundColor: 0x222222,
});

const hud = createHUD();
app.stage.addChild(hud);

joinRoom("arena-1");

socket.on("connect", () => {
  console.log(`✅ Connected as ${socket.id}`);
  initGame(app, socket);
});
