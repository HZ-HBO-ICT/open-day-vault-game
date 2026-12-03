// Game settings. Change these to fit your physical vault.
const CONFIG = {
  code: "3455",                    // the 4-digit code on the lockbox
  fibShown: [0, 1, 1, 2, 3, 5, 8], // level 1 shows these numbers, the answer is the sum of the last two
  searchMax: 1000,                 // level 3: the backdoor port is between 1 and this number
  searchAttempts: 10,              // 10 scans is always enough for 1-1000 if you use binary search
  searchSeconds: 120,              // level 3 timer
  redAlertAt: 0.5,                 // level 3 turns red when this part of the time has passed (0.5 = halfway)
  criticalSeconds: 15,             // level 3 goes into critical mode for the last 15 seconds
  lastChanceSeconds: 8,            // level 3 goes wild for the last 8 seconds (or when 1 scan is left)
  idleResetSeconds: 240,           // go back to the start screen when nobody types for this long
  resetWord: "hz-reset",           // staff: type this at any prompt to restart (F5 works too)
  sound: true,
};

// The answer of level 1 is also the key for the cipher in level 2.
const FIB_ANSWER = CONFIG.fibShown.at(-1) + CONFIG.fibShown.at(-2);
