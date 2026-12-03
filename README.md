# open-day-vault-game
Vault game showcase used in promotion of the study programme.

Open `index.html` in a browser (full screen with F11). Players crack 4 levels,
and each level gives them what they need for the next one:

| Level | Topic | Players get |
|---|---|---|
| 1. Pattern lock | Fibonacci (algorithms) | digit 1 and the key `13` |
| 2. Encrypted message | Caesar cipher / ROT13 (cryptography) | digit 2 and the command `OVERRIDE` |
| 3. Firewall | Binary search on a timer (algorithms) | digit 3 and a warning about `access.log` |
| 4. Forensics | Log file analysis (cybersecurity) | digit 4 (last digit of the intruder's IP) |

The code collected along the way opens the physical vault.

## Code
The JavaScript is in `js/`, loaded in order by `index.html`:
- `config.js`: all settings
- `terminal.js`: printing text, reading input, the vault code and hints
- `effects.js`: matrix background, sounds and red alert
- `level1-fibonacci.js` to `level4-logs.js`: one file per level
- `main.js`: plays the intro, the 4 levels and the finale

## Settings
All settings are in `js/config.js`:
- `code`: the 4-digit code on the lockbox (default `3455`). The cipher message and the intruder's IP update automatically.
- `searchSeconds` / `searchAttempts`: time and scans for level 3 (default 120 s, 10 scans).
- `redAlertAt` / `criticalSeconds` / `lastChanceSeconds`: when level 3 turns red (default halfway), goes critical (last 15 s) and goes wild (last 8 s, or when one scan is left).
- `idleResetSeconds`: the game goes back to the start screen when nobody types for this long.

## For booth staff
- Type `HINT` at any prompt for a hint (more hints each time).
- Type `hz-reset` at any prompt, or press F5, to restart for the next group.
- The level 3 port is random every round, so watching other groups doesn't help.

`assignment.html` is the printable mission sheet for the table.
