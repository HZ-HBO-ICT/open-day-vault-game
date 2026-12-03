// Level 2: a message encrypted with a Caesar cipher, using the key from level 1.
// The decoded message gives the second digit and the command OVERRIDE.

const SHIFT = FIB_ANSWER % 26;
const DIGIT_WORDS = ["ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE"];
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ALPHABET = [];
for (let i = 0; i < LETTERS.length; i++) {
  ALPHABET.push(LETTERS[i]);
}

/**
 * Moves every capital letter a number of places in the alphabet. Z wraps around to A.
 * @param {string} text - Text in CAPITALS. Other characters stay the same.
 * @param {number} shift - Places to move. Negative moves back (decodes).
 * @returns {string} The shifted text.
 */
function caesar(text, shift) {
  return text.replace(/[A-Z]/g, (letter) => {
    const position = (letter.charCodeAt(0) - 65 + shift + 260) % 26; // + 260 keeps it positive
    return String.fromCharCode(position + 65);
  });
}

const level2 = {
  title: "LEVEL 2/4 :: ENCRYPTED MESSAGE",

  hints: [
    `Your key from level 1 is ${FIB_ANSWER}. Move every letter ${SHIFT} places BACK in the alphabet.`,
    `Example: ${caesar("THE", SHIFT)} means THE.`,
    "Cheat sheet:\n" +
      "SECRET: " + ALPHABET.join(" ") + "\n" +
      "REAL  : " + ALPHABET.map((letter) => caesar(letter, -SHIFT)).join(" "),
  ],

  /** Shows the secret message and waits for the command that is hidden in it. */
  async play() {
    const message = `THE SECOND DIGIT IS ${DIGIT_WORDS[CONFIG.code[1]]}. TO GET INTO THE NETWORK, TYPE OVERRIDE`;

    await type(level2.title, "title");
    await type("We intercepted this:");
    line("");
    line(caesar(message, SHIFT), "cipher");
    line("");
    await type("Each letter was shifted forward by your key. Decode it!");

    while (true) {
      const answer = (await ask("COMMAND")).toUpperCase();
      if (answer === "OVERRIDE") break;
      denied();
      if (answer.includes("DIGIT") || answer.includes("NETWORK")) {
        await type("Nice decoding! Now do what it says.", "hint");
      } else {
        await type("UNKNOWN COMMAND.", "error");
      }
    }

    await type("OVERRIDE ACCEPTED.", "ok");
    revealDigit(1);
    line("");
    line("Caesar cipher: Julius Caesar used it 2000 years ago.", "dim");
    if (SHIFT === 13) line("With key 13 it's called ROT13.", "dim");
    await ask("PRESS ENTER");
  },
};
