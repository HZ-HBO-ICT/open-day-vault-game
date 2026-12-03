// Level 1: a stream of Fibonacci numbers. The next number is the key for level 2.
// Gives the first digit.
const level1 = {
  title: "LEVEL 1/4 :: PATTERN LOCK",

  hints: [
    "Look back at the past to discover the future.",
    "Compare each number with the two numbers before it.",
    "1 + 1 = 2, 1 + 2 = 3, 2 + 3 = 5 ... so what is 5 + 8?",
  ],

  /** Shows the numbers one by one, then waits for the right next number. */
  async play() {
    await type(level1.title, "title");
    await type("Watch closely...");
    await sleep(1200);

    const stream = [];
    for (let i = 0; i < CONFIG.fibShown.length; i++) {
      stream.push(CONFIG.fibShown[i]);
    }
    stream.push("??");
    for (const number of stream) {
      clear();
      line(String(number), "number");
      await sleep(2000);
    }

    clear();
    line(level1.title, "title");
    line(stream.join("  "), "big");
    await type("What comes next?");

    while ((await ask("NEXT")) !== String(FIB_ANSWER)) {
      denied();
      await type("ACCESS DENIED.", "error");
    }

    success();
    await type(`ACCESS GRANTED. Key saved: ${FIB_ANSWER}`, "ok");
    revealDigit(0);
    await type(`First digit: ${CONFIG.code[0]}`);
    line("");
    line("Fibonacci: each number is the sum of the two before it.", "dim");
    await ask("PRESS ENTER");
  },
};
