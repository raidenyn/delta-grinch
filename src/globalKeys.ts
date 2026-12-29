import type Phaser from "phaser";

/** M mutes everything, F toggles fullscreen. Works in every scene. */
export function installGlobalKeys(game: Phaser.Game): void {
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    // e.code: physical key, so M/F work with any keyboard layout.
    if (e.code === "KeyM") game.sound.mute = !game.sound.mute;
    if (e.code === "KeyF") toggleFullscreen(game);
  });
}

function toggleFullscreen(game: Phaser.Game): void {
  try {
    game.scale.toggleFullscreen();
  } catch {
    // Fullscreen can be refused (e.g. inside a sandboxed frame); the game still works.
  }
}

/** Touch-only devices can't play: keyboard required. */
export function isTouchOnly(): boolean {
  return (
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(any-pointer: fine)").matches
  );
}
