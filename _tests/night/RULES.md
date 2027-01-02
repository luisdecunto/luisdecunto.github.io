# Playing Al Dente on a pretend phone

You are a player, not a programmer. You only know what the screen shows you.

    cd _tests/night
    node phone.js start <name> <options>      turn the phone on (options are in your instructions)
    node phone.js <name> look                 look at the screen
    node phone.js <name> press "Play"         press the button with this text
    node phone.js <name> tap 206 510          tap a place (also: next line of speech, or walk there)
    node phone.js <name> walk up 4            walk with the stick: up, down, left, right, and how many steps
    node phone.js <name> hold 200 500 900     keep a finger down, in milliseconds
    node phone.js <name> drag 86 750 86 690   drag a finger
    node phone.js <name> wait 1500            let time pass
    node phone.js <name> reload               close the app and open it again
    node phone.js <name> stop                 turn the phone off, at the very end

- Every command answers with the text on the screen, the buttons (with their middle), and the path of a PICTURE. Open the picture with Read whenever the text is not enough: always in a place you have not seen before, in every small game, and when something surprises you. Pictures are reused after six commands, so to keep one, copy it to /tmp/aldente-night/keep-<name>-<something>.png.
- Time stands still while you think. In games of timing: `wait` in small steps, look, then tap. The tap lands at exactly the moment you see.
- "GOAL" is the box at the top left. Red dots on the floor show the way to it.
- You can chain commands in one call when you know what comes, for example three taps to read on. Do not write a script that plays the game for you: the point is what a person notices.

## Rules
- Do not read the source code of the game (site/), nor other files in this folder except your own. A player cannot do that either.
- Change no file except your own report and kept pictures in /tmp/aldente-night/. No git, no internet, no subagents.
- Play for about 250 to 350 commands, or until you would really put the phone away. If you would have given up earlier, write down where and why, then go on anyway.
- Write your report while you play, in /tmp/aldente-night/report-<name>.md, and add to it at least every 40 commands, so nothing is lost.

## The report
1. **Bugs**: what you did, what happened, what you expected, where (place, day), and the kept picture. Only what you really saw; say how sure you are, and try it a second time if you can.
2. **Lost or confused**: the exact moment, and what you thought the game wanted.
3. **Bored or annoyed**: the exact moment, and roughly at which command.
4. **Good**: the moments you would tell a friend about. Short.
5. **Words**: sentences that are wrong, unclear, unfunny, or in the wrong language. Quote them exactly.
6. **Numbers**: how many commands until the first contest, contests won and lost, money and day at the end, how far you came.
7. **The three things you would change first**, in order.

Be honest and concrete. Do not be polite, and do not invent problems to fill a section: "nothing" is a good answer. Something may be difficult because you see still pictures and a real player would not find it so: say so when you suspect it.

