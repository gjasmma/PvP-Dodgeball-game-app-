export function initGame(app, socket) {
  // Simple example: create player circle that can move with arrow keys

  const player = new app.PIXI.Graphics();
  player.beginFill(0x00ff00);
  player.drawCircle(0, 0, 15);
  player.endFill();
  player.x = 100;
  player.y = 100;
  app.stage.addChild(player);

  const keys = {};
  window.addEventListener("keydown", (e) => (keys[e.key] = true));
  window.addEventListener("keyup", (e) => (keys[e.key] = false));

  app.ticker.add(() => {
    if (keys["ArrowUp"]) player.y -= 3;
    if (keys["ArrowDown"]) player.y += 3;
    if (keys["ArrowLeft"]) player.x -= 3;
    if (keys["ArrowRight"]) player.x += 3;
  });

  // TODO: Add socket multiplayer sync here
}
