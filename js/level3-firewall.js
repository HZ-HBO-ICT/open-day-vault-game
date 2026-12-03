// Level 3: find a hidden port with binary search before the timer runs out.
// Gives the third digit and points the players to access.log for level 4.

const HACKER = "[ZER0]";

const level3 = {
  title: "LEVEL 3/4 :: FIREWALL",

  hints: [
    `Don't guess randomly. Start in the middle: port ${Math.floor(CONFIG.searchMax / 2)}.`,
    "Every time, pick the middle of what is still possible. 500 -> HIGHER -> 750.",
    "Write down the lowest and highest port that are still possible. Scan halfway between.",
  ],

  /** Explains the level, then plays rounds until the players find the backdoor. */
  async play() {
    await type(level3.title, "title");
    await type(`${HACKER}: Nice work! But the firewall will spot us soon.`, "chat");
    await type(`${HACKER}: My backdoor is on a port from 1 to ${CONFIG.searchMax}. Find it!`, "chat");
    line("");
    line(`Each scan tells you HIGHER or LOWER. ${CONFIG.searchAttempts} scans, ${CONFIG.searchSeconds} seconds.`, "dim");
    await ask("PRESS ENTER TO START");

    while (true) {
      const result = await level3.playRound();
      if (result.won) break;
      setAlertMode(1);
      setMatrixRed(1);
      await siren();
      setRainRunning(false); // disconnected: the screen "turns off"
      await type(`CONNECTION TERMINATED. ${result.reason}`, "firewall");
      await type(`${HACKER}: Kicked out! It was port ${result.target}. I moved it, try again.`, "chat");
      await ask("PRESS ENTER TO RETRY");
    }

    setAlertMode(0);
    setMatrixRed(0);
    success();
    await type(`${HACKER}: Smooth! Third digit: ${CONFIG.code[2]}`, "chat");
    revealDigit(2);
    line("");
    line("Binary search: scanning the middle halves the options every time.", "dim");
    line("1000 -> 500 -> 250 -> 125 -> 63 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1", "dim");
    line("");
    await sleep(1500);
    beep(300, 0.3, "sawtooth");
    await type(`${HACKER}: Wait... someone else broke into the admin account last night!`, "chat");
    await ask("PRESS ENTER TO OPEN access.log");
  },

  /**
   * Plays one timed round with a new random port.
   * @returns {Promise<{won: boolean, target?: number, reason?: string}>} Whether the players found the port.
   */
  async playRound() {
    clear();
    setAlertMode(0);
    setMatrixRed(0);
    setRainRunning(true);
    line(level3.title, "title");

    const target = 1 + Math.floor(Math.random() * CONFIG.searchMax);
    const total = CONFIG.searchSeconds;
    let scansLeft = CONFIG.searchAttempts;
    let mistakes = 0; // every closed port turns a bit more of the matrix rain red
    let timeLeft = total;
    let alertMode = 0;

    // Messages that show up while the timer runs. "at" is seconds since the start,
    // "mode" makes the alarm more intense (1 = red alert, 2 = critical).
    const events = [
      { at: total * 0.2, text: "FIREWALL: Unusual traffic detected...", style: "firewall" },
      { at: total * 0.35, text: `${HACKER}: It's scanning the network. Keep going!`, style: "chat" },
      { at: total * CONFIG.redAlertAt, text: "!! RED ALERT: THE FIREWALL IS TRACING YOU !!", style: "firewall", mode: 1 },
      { at: total * 0.75, text: `${HACKER}: Faster! It's getting closer!`, style: "chat" },
      { at: total - CONFIG.criticalSeconds, text: "!! CRITICAL: FIREWALL CLOSING IN !!", style: "firewall", mode: 2 },
    ];

    /** Shows the trace bar, the seconds left and the scans left at the top left. */
    function renderStatus() {
      const width = 16;
      const filled = Math.round(((total - timeLeft) / total) * width);
      const bar = "#".repeat(filled) + "-".repeat(width - filled);
      statusEl.textContent = `TRACE [${bar}] ${String(timeLeft).padStart(3)}s  SCANS: ${scansLeft}`;
    }

    /**
     * Makes the alarm more intense, with a message and a siren.
     * It never goes back down, so a late "RED ALERT" can't undo "LAST CHANCE".
     * @param {number} mode - 1 = red alert, 2 = critical, 3 = last chance.
     * @param {string} message - Shown when the alarm goes up.
     */
    function raiseAlert(mode, message) {
      if (mode <= alertMode) return;
      alertMode = mode;
      line(message, "firewall");
      setAlertMode(mode);
      if (mode === 3) panicSiren();
      else siren(2);
    }

    /** Runs every second: counts down, shows events and ends the round when time is up. */
    function tick() {
      timeLeft--;
      renderStatus();

      for (const event of events) {
        if (event.done || total - timeLeft < event.at) continue;
        event.done = true;
        if (event.mode) {
          raiseAlert(event.mode, event.text);
        } else {
          line(event.text, event.style);
          beep(event.style === "firewall" ? 250 : 900, 0.12, event.style === "firewall" ? "sawtooth" : "square");
        }
      }

      if (timeLeft <= CONFIG.lastChanceSeconds) raiseAlert(3, "!! LAST CHANCE: TRACE ALMOST COMPLETE !!");

      if (timeLeft > 0 && alertMode === 3) {
        heartbeat();
        sweep(700, 1400, 0.25);
      }
      else if (timeLeft > 0 && timeLeft <= CONFIG.criticalSeconds) beep(1000, 0.03);
      if (timeLeft <= 0) finishAsk(null);
    }

    renderStatus();
    const timer = setInterval(tick, 1000);

    try {
      while (scansLeft > 0) {
        const label = scansLeft === 1 ? "LAST SCAN" : `SCAN ${CONFIG.searchAttempts - scansLeft + 1}/${CONFIG.searchAttempts}`;
        const answer = await ask(label);
        if (answer === null) return { won: false, target, reason: "Time's up." };

        const port = Number(answer);
        if (!Number.isInteger(port) || port < 1 || port > CONFIG.searchMax) {
          line(`Type a number from 1 to ${CONFIG.searchMax}.`, "error");
          continue;
        }

        scansLeft--;
        renderStatus();
        if (port === target) {
          line(`port ${port}: BACKDOOR OPEN!`, "ok");
          return { won: true };
        }
        mistakes++;
        setMatrixRed(mistakes / CONFIG.searchAttempts);
        beep(port < target ? 700 : 400, 0.08);
        line(`port ${port}: closed   ${port < target ? "^ HIGHER" : "v LOWER"}`, "guess");
        if (scansLeft === 1) raiseAlert(3, "!! LAST CHANCE: ONE SCAN LEFT !!");
      }
      return { won: false, target, reason: "Out of scans." };
    } finally {
      clearInterval(timer);
      statusEl.textContent = "";
    }
  },
};
