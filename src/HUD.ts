import * as PIXI from "pixi.js";

export function createHUD() {
  const hud = new PIXI.Container();

  const style = new PIXI.TextStyle({
    fill: "white",
    fontSize: 24,
  });

  const text = new PIXI.Text("HUD: Score 0", style);
  text.position.set(10, 10);
  hud.addChild(text);

  // Append the HUD container to the PIXI stage
  return hud;
}
