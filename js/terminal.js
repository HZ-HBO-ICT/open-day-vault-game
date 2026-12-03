// Everything to do with the terminal window: printing text, reading input,
// the vault code at the top right and the hints.

const screenEl = document.getElementById("screen");
const codebar = document.getElementById("codebar");
const statusEl = document.getElementById("status");
const promptEl = document.getElementById("prompt");
const promptLabel = document.getElementById("label");
const typedEl = document.getElementById("typed");
const input = document.getElementById("input");

/**
 * Waits for a while. Use it with await: `await sleep(1000)`.
 * @param {number} ms - How long to wait, in milliseconds.
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Removes all text from the screen. */
function clear() {
  screenEl.innerHTML = "";
}

/**
 * Prints a line of text right away.
 * @param {string} text - The text to show.
 * @param {string} style - CSS class for the colour, like "ok", "error" or "dim".
 * @returns {HTMLDivElement} The new line.
 */
function line(text = "", style = "") {
  const el = document.createElement("div");
  el.className = "line " + style;
  el.textContent = text;
  screenEl.appendChild(el);
  screenEl.scrollTop = screenEl.scrollHeight;
  return el;
}

/**
 * Prints a line of text one letter at a time, like a typewriter.
 * @param {string} text - The text to show.
 * @param {string} style - CSS class for the colour.
 * @param {number} speed - Milliseconds per letter.
 * @returns {Promise<HTMLDivElement>} The new line, once it is fully typed.
 */
async function type(text, style = "", speed = 18) {
  const el = line("", style);
  for (const letter of text) {
    el.textContent += letter;
    screenEl.scrollTop = screenEl.scrollHeight;
    await sleep(speed);
  }
  return el;
}

// Which digits of the vault code the players have found so far
const revealed = [false, false, false, false];

/** Shows the vault code at the top right, with _ for digits that are still hidden. */
function renderCode() {
  const digits = [];
  for (let i = 0; i < CONFIG.code.length; i++) {
    digits.push(revealed[i] ? CONFIG.code[i] : "_");
  }
  codebar.textContent = `VAULT CODE: ${digits.join(" ")}`;
}

/**
 * Reveals one digit of the vault code with a flash and a beep.
 * @param {number} i - Which digit: 0, 1, 2 or 3.
 */
function revealDigit(i) {
  revealed[i] = true;
  renderCode();
  codebar.classList.remove("flash");
  void codebar.offsetWidth; // forces the browser to restart the animation
  codebar.classList.add("flash");
  success();
}

renderCode();

// The player types into a hidden <input>. We copy what they type into the
// prompt on screen, so it looks like "LABEL > typed_".
let waitingForAnswer = null; // the resolve function of the open ask(), or null
let lastActivity = Date.now();

/**
 * Shows a prompt and waits until the player presses ENTER.
 * @param {string} label - Text before the ">", like "COMMAND".
 * @returns {Promise<string|null>} What the player typed, or null if the prompt was cancelled.
 */
function ask(label) {
  promptLabel.textContent = label;
  input.value = "";
  typedEl.textContent = "";
  promptEl.hidden = false;
  input.focus();
  return new Promise((resolve) => (waitingForAnswer = resolve));
}

/**
 * Closes the open prompt and gives the answer back to whoever called ask().
 * @param {string|null} value - The answer. Use null to cancel, for example when the timer runs out.
 */
function finishAsk(value) {
  if (!waitingForAnswer) return;
  const resolve = waitingForAnswer;
  waitingForAnswer = null;
  promptEl.hidden = true;
  resolve(value);
}

input.addEventListener("input", () => {
  typedEl.textContent = input.value;
});

input.addEventListener("keydown", (event) => {
  lastActivity = Date.now();
  if (event.key !== "Enter" || !waitingForAnswer) return;
  event.preventDefault();
  const value = input.value.trim();

  if (value.toLowerCase() === CONFIG.resetWord) return location.reload();

  line(`${promptLabel.textContent} > ${value}`, "echo");
  input.value = "";
  typedEl.textContent = "";

  if (value.toLowerCase() === "hint") return showHint();
  finishAsk(value);
});

// Keep the focus on the hidden input, so typing always works
document.addEventListener("click", () => input.focus());
document.addEventListener("keydown", () => {
  if (document.activeElement !== input) input.focus();
});

// Hints for the current level. Each time the player types HINT they get the next one.
let currentHints = [];
let hintsShown = 0;

/**
 * Sets the hints for the part of the game that is starting now.
 * @param {string[]} hints - From vague to very specific. Use \n for extra lines.
 */
function setHints(hints) {
  currentHints = hints;
  hintsShown = 0;
}

/** Prints the next hint. After the last one, it keeps repeating the last one. */
function showHint() {
  if (currentHints.length === 0) return line("HINT: No hints here.", "hint");
  const hint = currentHints[Math.min(hintsShown, currentHints.length - 1)];
  hintsShown++;
  for (const part of hint.split("\n")) line("HINT: " + part, "hint");
}
