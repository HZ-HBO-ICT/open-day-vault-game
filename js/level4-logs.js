// Level 4: find the intruder in a login log.
// The last digit of the intruder's IP address is the last digit of the code.

const INTRUDER_IP = `203.0.113.14${CONFIG.code[3]}`;

/**
 * Builds the fake access.log. The intruder fails many times in a row, then gets in.
 * @returns {string[]} One string per log line.
 */
function buildLog() {
  const I = INTRUDER_IP;
  // [time, result, user, ip]
  // Easter eggs: 3.14.15.92 is pi, 10.11.235.8 hides the Fibonacci numbers from level 1,
  // 10.42.0.42 is the answer to everything, 10.101.10.1 looks like binary,
  // 10.0.0.7 is James Bond and 127.0.0.1 is localhost.
  const rows = [
    ["23:41:07", "SUCCESS", "fblau", "3.14.15.92"],
    ["23:45:00", "SUCCESS", "anieu", "10.0.0.7"],
    ["23:52:13", "SUCCESS", "hmass", "192.168.13.37"],
    ["23:58:30", "SUCCESS", "etolh", "10.11.235.8"],
    ["00:00:01", "SUCCESS", "backup", "127.0.0.1"],
    ["00:12:44", "FAILED ", "vstam", "10.42.0.42"],
    ["00:12:51", "SUCCESS", "vstam", "10.42.0.42"],
    ["00:47:19", "FAILED ", "hmass", "192.168.13.37"],
    ["00:47:26", "FAILED ", "hmass", "192.168.13.37"],
    ["00:47:40", "SUCCESS", "hmass", "192.168.13.37"],
    ["01:33:02", "FAILED ", "admin", "10.101.10.1"],
    ["01:33:15", "SUCCESS", "admin", "10.101.10.1"],
    ["02:00:01", "SUCCESS", "backup", "127.0.0.1"],
    ["02:41:55", "SUCCESS", "fblau", "3.14.15.92"],
    ["03:11:02", "FAILED ", "admin", I],
    ["03:11:04", "FAILED ", "admin", I],
    ["03:11:07", "FAILED ", "admin", I],
    ["03:11:09", "FAILED ", "admin", I],
    ["03:11:12", "FAILED ", "admin", I],
    ["03:11:14", "FAILED ", "admin", I],
    ["03:11:17", "FAILED ", "admin", I],
    ["03:11:19", "FAILED ", "admin", I],
    ["03:11:22", "FAILED ", "admin", I],
    ["03:12:04", "SUCCESS", "admin", I],
    ["04:00:01", "SUCCESS", "backup", "127.0.0.1"],
    ["04:04:04", "FAILED ", "etolh", "10.11.235.8"],
    ["04:04:19", "SUCCESS", "etolh", "10.11.235.8"],
    ["05:23:42", "FAILED ", "anieu", "10.0.0.7"],
    ["05:23:58", "SUCCESS", "anieu", "10.0.0.7"],
    ["06:00:01", "SUCCESS", "backup", "127.0.0.1"],
    ["07:45:03", "FAILED ", "vstam", "10.42.0.42"],
    ["07:45:12", "FAILED ", "vstam", "10.42.0.42"],
    ["07:45:31", "SUCCESS", "vstam", "10.42.0.42"],
    ["07:58:09", "SUCCESS", "fblau", "3.14.15.92"],
    ["08:00:07", "SUCCESS", "anieu", "10.0.0.7"],
    ["08:03:27", "SUCCESS", "hmass", "192.168.13.37"],
    ["08:15:50", "SUCCESS", "etolh", "10.11.235.8"],
  ];
  return rows.map(([time, result, user, ip]) => `${time}  LOGIN ${result}  user=${user.padEnd(6)} ip=${ip}`);
}

const level4 = {
  title: "LEVEL 4/4 :: FORENSICS",

  hints: [
    "Look at the FAILED logins. Does one IP address fail a lot?",
    "Password guessing looks like: fail, fail, fail, fail ... SUCCESS.",
    "Look around 03:11 in the log.",
  ],

  /** Prints the log and waits for the intruder's IP address. */
  async play() {
    line(level4.title, "title");
    await type("$ cat access.log", "dim");
    const log = buildLog();
    for (const row of log) {
      line(row, "log");
      await sleep(40);
    }
    line("");
    await type("Who broke into the admin account? Enter their IP.");

    const ipsInLog = log.map((row) => row.split("ip=")[1]);
    while (true) {
      const answer = await ask("INTRUDER IP");
      if (answer === INTRUDER_IP) break;
      denied();
      if (ipsInLog.includes(answer)) {
        await type("Looks normal. Look for MANY failed logins.", "error");
      } else {
        await type("Not in the log. Typo?", "error");
      }
    }

    await type(`Blocking ${INTRUDER_IP} ...`);
    await sleep(800);
    await type("INTRUDER BLOCKED.", "ok");
    revealDigit(3);
    await type(`The last digit of their IP completes the code: ${CONFIG.code[3]}`);
    line("");
    line("Many failed logins in a short time = someone guessing passwords.", "dim");
    await ask("PRESS ENTER");
  },
};
