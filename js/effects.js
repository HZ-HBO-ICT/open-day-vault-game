// Visual and sound effects: the falling matrix letters, beeps and the red alert.

const canvas = document.getElementById("matrix");
const ctx = canvas.getContext("2d");
const overlay = document.querySelector(".overlay");
const MATRIX_LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()";
const FONT_SIZE = 16;
let drops = []; // for each column: the row where its letter falls next
let columnOrder = []; // a random number per column, columns with a low number turn red first
let redShare = 0;     // how much of the rain is red: 0 = all green, 1 = all red
let rainSpeed = 1;    // how many rows the letters fall per frame
let rainRunning = true; // false = the rain is frozen, like the connection was cut

/** Makes the canvas as big as the window and starts all columns at the top. */
function resizeMatrix() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  drops = Array(Math.floor(canvas.width / FONT_SIZE)).fill(1);
  columnOrder = drops.map(() => Math.random());
}

/** Lets every column fall one row, on top of a slightly faded copy of the last frame. */
function drawRainStep() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = FONT_SIZE + "px 'Share Tech Mono', monospace";
  for (let i = 0; i < drops.length; i++) {
    const letter = MATRIX_LETTERS[Math.floor(Math.random() * MATRIX_LETTERS.length)];
    ctx.fillStyle = columnOrder[i] < redShare ? "#F00" : "#0F0";
    ctx.fillText(letter, i * FONT_SIZE, drops[i] * FONT_SIZE);
    if (drops[i] * FONT_SIZE > canvas.height && Math.random() > 0.975) drops[i] = 0;
    drops[i]++;
  }
}

/** Draws one frame of the matrix rain. When rainSpeed is higher, it falls more rows at once. */
function drawMatrix() {
  if (!rainRunning) return;
  for (let i = 0; i < rainSpeed; i++) drawRainStep();
}

resizeMatrix();
window.addEventListener("resize", resizeMatrix);
setInterval(drawMatrix, 99);

let audio = null; // created on the first beep, browsers block sound before the player has pressed a key

/**
 * Plays a tone that slides from one pitch to another, like the "whoop" of a siren.
 * @param {number} fromFreq - Starting pitch in Hz. Higher number = higher sound.
 * @param {number} toFreq - Pitch at the end, in Hz.
 * @param {number} duration - Length in seconds.
 * @param {OscillatorType} wave - Sound type: "square", "sawtooth", "sine" or "triangle".
 */
function sweep(fromFreq, toFreq, duration, wave = "sawtooth") {
  if (!CONFIG.sound) return;
  try {
    audio = audio || new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(fromFreq, audio.currentTime);
    osc.frequency.linearRampToValueAtTime(toFreq, audio.currentTime + duration);
    gain.gain.value = 0.05;
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + duration);
  } catch (e) {
    // No sound available, the game works fine without it
  }
}

/**
 * Plays a short tone at one pitch.
 * @param {number} freq - Pitch in Hz. Higher number = higher sound.
 * @param {number} duration - Length in seconds.
 * @param {OscillatorType} wave - Sound type: "square", "sawtooth", "sine" or "triangle".
 */
function beep(freq = 600, duration = 0.1, wave = "square") {
  sweep(freq, freq, duration, wave);
}

/** Plays the low buzz for a wrong answer. */
function denied() {
  beep(160, 0.25, "sawtooth");
}

/** Plays the high beep for a right answer. */
function success() {
  beep(880, 0.15);
}

/**
 * Shakes the terminal and plays a siren.
 * @param {number} times - How many times the siren goes high-low.
 * @returns {Promise<void>} Resolves when the siren is done.
 */
async function siren(times = 4) {
  overlay.classList.add("alarm");
  for (let i = 0; i < times; i++) {
    beep(300, 0.2, "sawtooth");
    await sleep(250);
    beep(220, 0.2, "sawtooth");
    await sleep(250);
  }
  overlay.classList.remove("alarm");
}

/**
 * Shakes the terminal and plays a fast siren that climbs higher with every whoop.
 * @param {number} times - How many whoops.
 * @returns {Promise<void>} Resolves when the siren is done.
 */
async function panicSiren(times = 8) {
  overlay.classList.add("alarm");
  for (let i = 0; i < times; i++) {
    sweep(400 + i * 50, 1100 + i * 100, 0.18);
    await sleep(200);
  }
  overlay.classList.remove("alarm");
}

/** Plays one heartbeat: two low thumps. */
async function heartbeat() {
  beep(110, 0.08, "triangle");
  await sleep(160);
  beep(80, 0.12, "triangle");
}

/**
 * Switches how alarming the page looks.
 * @param {number} mode - 0 = normal (green), 1 = red alert, 2 = critical (faster pulse),
 *   3 = last chance (glitching terminal and fast rain).
 */
function setAlertMode(mode) {
  document.body.classList.toggle("redalert", mode >= 1);
  document.body.classList.toggle("critical", mode >= 2);
  document.body.classList.toggle("lastchance", mode >= 3);
  rainSpeed = mode >= 3 ? 3 : 1;
}

/**
 * Freezes or restarts the matrix rain.
 * @param {boolean} running - false = freeze the letters where they are, true = let them fall again.
 */
function setRainRunning(running) {
  rainRunning = running;
}

/**
 * Sets how much of the falling matrix rain is red.
 * @param {number} share - 0 = all green, 0.3 = about 30% of the columns red, 1 = all red.
 */
function setMatrixRed(share) {
  redShare = share;
}
