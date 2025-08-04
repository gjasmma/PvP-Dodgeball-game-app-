import PIXI from "pixi.js";
import { Socket } from "socket.io-client";

interface Velocity {
  x: number;
  y: number;
}

export function initGame(app: PIXI.Application, socket: Socket) {
  const localPlayer = new PIXI.Graphics();
  localPlayer.beginFill(0x00ff00);
  localPlayer.drawCircle(0, 0, 15);
  localPlayer.endFill();
  localPlayer.x = 100;
  localPlayer.y = 100;
  app.stage.addChild(localPlayer);

  const players: Record<string, PIXI.Graphics> = {};
  const keys: Record<string, boolean> = {};
  const balls: PIXI.Graphics[] = [];
  const speed = 3;

  // Movement input
  window.addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = true));
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  // Player movement + ball update loop
  app.ticker.add(() => {
    let moved = false;

    if (keys["w"]) {
      localPlayer.y -= speed;
      moved = true;
    }
    if (keys["s"]) {
      localPlayer.y += speed;
      moved = true;
    }
    if (keys["a"]) {
      localPlayer.x -= speed;
      moved = true;
    }
    if (keys["d"]) {
      localPlayer.x += speed;
      moved = true;
    }

    if (moved) {
      socket.emit("playerMove", {
        x: localPlayer.x,
        y: localPlayer.y,
        time: Date.now(),
      });
    }

    // Update and move balls
    balls.forEach((ball) => {
      const vel = (ball as any).velocity as Velocity;
      ball.x += vel.x;
      ball.y += vel.y;

      // Check collision with other players
      Object.entries(players).forEach(([id, other]) => {
        const dx = ball.x - other.x;
        const dy = ball.y - other.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 15) {
          // Player hit
          app.stage.removeChild(other);
          delete players[id];
          socket.emit("playerHit", id);
        }
      });
    });
  });

  // Ball throw on mouse click
  window.addEventListener("click", () => {
    const ball = new PIXI.Graphics();
    ball.beginFill(0xffff00);
    ball.drawCircle(0, 0, 5);
    ball.endFill();

    ball.x = localPlayer.x;
    ball.y = localPlayer.y;

    const mouse = app.renderer.plugins.interaction.mouse.global;
    const angle = Math.atan2(mouse.y - ball.y, mouse.x - ball.x);

    (ball as any).velocity = {
      x: Math.cos(angle) * 7,
      y: Math.sin(angle) * 7,
    };

    balls.push(ball);
    app.stage.addChild(ball);
  });

  // Receive updates for other players
  socket.on("playerUpdate", ({ id, x, y }) => {
    if (id === socket.id) return;

    if (!players[id]) {
      const other = new PIXI.Graphics();
      other.beginFill(0xff0000);
      other.drawCircle(0, 0, 15);
      other.endFill();
      app.stage.addChild(other);
      players[id] = other;
    }

    players[id].x = x;
    players[id].y = y;
  });

  // Player disconnect
  socket.on("playerDisconnected", (id: string) => {
    if (players[id]) {
      app.stage.removeChild(players[id]);
      delete players[id];
    }
  });

  // Game over handler
  socket.on("gameOver", (winnerId: string) => {
    const message =
      winnerId === socket.id
        ? "🏆 You won the game!"
        : `💀 You lost! Winner: ${winnerId}`;
    alert(message);
    window.location.reload(); // Reset game
  });
}
