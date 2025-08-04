import React, { useEffect, useRef } from "react";
import { Application } from "pixi.js";
import socket, { joinRoom } from "./socket";
import { initGame } from "./game";

export default function App() {
  const containerRef = useRef < HTMLDivElement > null;

  useEffect(() => {
    if (!containerRef.current) return;

    const app = new Application({
      width: 800,
      height: 600,
      backgroundColor: 0x222222,
    });

    containerRef.current.appendChild(app.view);

    joinRoom("arena-1");

    socket.on("connect", () => {
      console.log("Connected as:", socket.id);
      initGame(app, socket);
    });

    return () => {
      app.destroy(true, { children: true });
      socket.disconnect();
    };
  }, []);

  return (
    <>
      <div id="hud">🎮 Controls: WASD to move, Click to throw</div>
      <div ref={containerRef} />
    </>
  );
}
