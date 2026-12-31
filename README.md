# The Christmas Feud

## On the party laptop
1. Install Node.js from nodejs.org (once).
2. Double-click `start.bat` (on Mac or Linux run `node server.js`). The game opens at http://localhost:3000.
3. If Windows asks about the firewall, allow private networks.
4. The laptop and both phones must be on the same Wi-Fi. Internet is not needed.

## Guest photos
Put them in the `photos` folder, named like `garen.jpg` or `ani.png`, and refresh the game page.
On a public server anyone with the address can open the photos, so use the laptop if you want them private.

## On Coolify
Deploy this folder with the Dockerfile and port 3000. Run one instance only: the rooms live in memory.
Phones then work on any network, because the QR codes use the site's own address.

## TV and host page
1. Connect the HDMI cable, press Windows + P and choose **Extend**.
2. In the game, press **Open the host page**. It opens a second window with the answers: keep it on the laptop.
3. Press **Send this to the TV** (Chrome or Edge), or drag the game window to the TV and press F.
4. Set up the teams and start. After that, run everything from the host page.

Keep both windows open. If the host page closes, the buttons come back on the big screen.
The host page address contains a private key: do not share it with the teams.

## Opening and voice
The show opens with Zaven's star entrance, a note, the names, a welcome and a short tour. **Next** on the host page (or the right arrow) skips a step.
The entrance, the note, the names, the welcome and the tour are recorded in Arabic (`vo` folder), so they play in any browser and without internet. To change a sentence, edit it in `index.html` and `vo/lines.js` and replace its mp3 in `vo`.
The questions and answers are read by the browser. A new guest needs `vo/name-....mp3` and a line in `vo/lines.js`, otherwise the browser reads all the names. Open the game in **Microsoft Edge** with internet: it has natural Arabic voices, other browsers may have none.
Turn the voice off on the setup screen or on the host page. Put `zaven.jpg` in `photos` to show Zaven's photo in the opening.

## Host keys
1-8 open an answer, X wrong, U undo, N next round, M sound, F full screen.
A and L buzz for the left and right team if a phone stops working.

## Family vote
- `/vote`: the family picks one answer per question. Each name votes once, and answers can be changed later from the same phone.
- `/results`: who voted, what they voted, and the button that puts the points in the game. Use the same browser that runs the game. It opens only with Zaven's private link (`نتائج التصويت.bat` on the laptop, never uploaded).
- A question counts after 3 voters and 2 different answers. Once the votes are in the game, only counted questions are played.
- Votes cover the built-in questions in `questions.js`, not the ones you add in the game.

Before sharing the link, add a persistent volume on `/data` on the server. Without it, every new deploy erases the votes, and the results page shows a warning.
