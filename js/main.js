// Starts the game and plays the levels in order.
// Each level gives the players what they need for the next one.

const levels = [level1, level2, level3, level4];
let playing = false;

/** Shows the start screen and waits for ENTER. */
async function intro() {
  setHints(["Just press ENTER to start."]);
  await type("HZ SECURE VAULT v4.2", "title");
  await type("Crack 4 levels to get the 4-digit vault code.");
  line("");
  line("Stuck? Type HINT.", "dim");
  await ask("PRESS ENTER TO START");
}

/** Shows the full code, then restarts the game after ENTER. */
async function finale() {
  setHints(["Enter the code on the vault keypad!"]);
  await type("VAULT CODE CRACKED", "title");
  const digits = [];
  for (let i = 0; i < CONFIG.code.length; i++) {
    digits.push(CONFIG.code[i]);
  }
  line(digits.join(" "), "number static");
  await type("Enter it on the vault keypad!", "ok");
  line("");
  line("Patterns, codes, smart searching and spotting hackers:", "dim");
  line("just a few of the skills that matter in ICT.", "dim");
  line("Curious what else there is to learn? Ask us!", "dim");
  await ask("PRESS ENTER TO RESTART");
  location.reload();
}

/** Restarts the game when nobody has typed for a while, so the next group starts fresh. */
function checkIdle() {
  const idleMs = Date.now() - lastActivity;
  if (playing && idleMs > CONFIG.idleResetSeconds * 1000) location.reload();
}

/** Runs the whole game from start screen to finale. */
async function main() {
  await intro();
  playing = true;
  for (const level of levels) {
    clear();
    setHints(level.hints);
    await level.play();
  }
  clear();
  await finale();
}

setInterval(checkIdle, 5000);
main();
