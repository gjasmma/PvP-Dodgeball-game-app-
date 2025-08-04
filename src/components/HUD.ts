import * as PIXI from "pixi.js";

export function createHUD() {
  const hud = new PIXI.Container();
  // Add HUD graphics/text here
  const style = new PIXI.TextStyle({
    fill: "white",
    fontSize: 24,
  });

  const text = new PIXI.Text("HUD: Score 0", style);
  hud.addChild(text);

  return hud;
}
