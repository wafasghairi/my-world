# My World – عالمي

A learning adventure for children of about 8. The child creates their own teacher, names it, dresses it, and explores a world of eight islands with it. Everything is in Arabic, French and English.

**Play it now: <https://wafasghairi.github.io/my-world/>**

The web link needs no installation. The teacher speaks with the natural voice, recorded in advance, but without saying the child's name; stories the child writes are read by the device's own voice. Progress is saved on that device only. Google sign-in and AI are off there.

On a phone or tablet, add it to the home screen first (browser menu, then "Add to Home Screen") and always open it from that icon. The game reopens at the same level, island and activity. Clearing the browser's data, or playing in a private window, erases the world.

## Open it on this computer

You need [Node.js](https://nodejs.org) 22 or newer. In a terminal, inside this folder:

```powershell
npm install
npm start
```

Then open <http://localhost:4173>. `npm install` is only needed the first time. Keep the terminal open while playing; press Ctrl+C to stop.

For the natural voice, run `npm run voice` once (it downloads about 130 MB into the `voice-model` folder). Without it the app uses the voices of the device.

## Open it on a phone or tablet

The phone or tablet must be on the same Wi-Fi as the computer.

```powershell
npm run share
```

The terminal prints an address such as `http://192.168.1.20:4173`. Type it into the browser of the phone or tablet. If Windows asks about the firewall, allow **private networks** only.

- The computer must stay on, with the terminal open.
- While sharing is on, anyone on the same Wi-Fi can open the app. Use it at home, not on public Wi-Fi.
- Children just type their name there. Google sign-in cannot work on a Wi-Fi address like this one, so each device keeps its own players and stars.
- The microphone does not work this way: browsers only allow it on `localhost` or on `https` addresses. Writing answers works everywhere.

To use it away from home, with the microphone, put it on a hosting service that runs Node.js and gives you an `https` address. The start command is `npm start`, with the setting `SHARE=1`, and `npm run voice` must run once during installation. The host must keep the `data` folder between restarts, or children lose their progress. Set up Google sign-in first (below): on an `https` address it then becomes required. Any Google account can sign in, so set a spending limit before you turn AI on there: every message is billed to you.

## The teacher: built-in and AI

**Built-in (works now, no internet needed).** The teacher greets the child, teaches the five daily words, asks questions, understands small spelling mistakes, gives clues, and answers questions about the animals, planets, countries, science topics and sums it knows. It follows rules and keywords. When it does not know, it says so.

**AI (optional, needs setup).** With AI, the teacher can hold a free conversation. It uses Anthropic's Claude, which is a paid service.

1. Give this computer access to a Claude Console account:

   ```powershell
   ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
   ```

   - With `ant auth login`, create a file named `.env` containing `MY_WORLD_AI=1`.
   - With a key, copy `.env.example` to `.env` and paste the key there. Never share that file.
2. Restart with `npm start`.
3. In the app, open the grown-ups button (top right), answer the sum, and turn on **Free conversation with AI**.

What to know before turning it on:

- Messages go to Anthropic. The child's first name is replaced before sending. Messages that look like a phone number, an email or an address are stopped on the device. These filters can miss things, so stay nearby.
- The model used (`claude-opus-5-6`) requires that Anthropic keeps messages for 30 days.
- AI can be wrong. If it fails, the built-in teacher takes over.
- Set a spending limit in the Console. The server also accepts at most 15 messages a minute from each device.
- Before offering the app to children outside your family, check Anthropic's rules for products used by minors and the privacy laws of your country.

## Google sign-in

Until this is set up, children simply type their name. Once it is set up, each child signs in with a Google account on this computer and on any `https` address, then types their name. Their world follows them from one device to another.

You need to do this part yourself, because it belongs to your Google account. It is free.

1. Open <https://console.cloud.google.com>, sign in and create a project, for example "My World".
2. Open **Google Auth Platform** and fill in the app name and a contact email. Choose **External** as the audience.
3. Under **Audience**, publish the app, or add each child's address as a test user.
4. Under **Clients**, create a client of type **Web application**. In **Authorised JavaScript origins** add:
   - `http://localhost`
   - `http://localhost:4173`
   - your `https` address, if you put the app online
5. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`). The client secret is not needed.
6. Copy `.env.example` to `.env`, paste the Client ID after `GOOGLE_CLIENT_ID=`, and restart the app. The terminal should say `Google sign-in: ready`.

Good to know:

- One Google account holds one world. Brothers and sisters each need their own account.
- Children under 13 (the age differs by country) need an account managed by a parent with Google Family Link. The parent may have to allow the app there.
- A child who already played with only a name can bring that world along after signing in.
- Before offering the app to children outside your family, check the privacy laws of your country.

## Languages

The three languages are always at the top of the screen: tap ع, FR or EN at any time and the child stays in the same place. The first time, the app follows the language of the browser. The built-in teacher understands questions in all three languages at any time.

To correct a translation, edit `src/i18n/fr.json` or `src/i18n/ar.json`: the English text is on the left, the translation on the right. The daily words are in `src/data/words.ts`. In Arabic the child is addressed in the masculine form.

## Voices

The teacher's voice is made on the computer that runs the app, by [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) with [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). Nothing the teacher says is sent to the internet. The voice model has an OpenRAIL-M licence, which lists forbidden uses: read it before selling or publishing the app.

The web link cannot run the voice model, so its sentences were recorded in advance. After changing what the teacher says, run `npm run record` (about 90 minutes for everything, only new sentences after that; it needs ffmpeg) and put the `voice-web` folder on the `voice` branch as `voice`.

If the voice model is missing, the app uses the voices of the device, which can sound robotic.

Microphone answers are off until a grown-up turns them on. In Chrome and Edge the recording is sent to the browser maker's speech service.

## Safety and data

- No adverts, no outside links in the child's screens, no chat with other people.
- With only a name, everything stays in the browser of the device. Clearing the browser's data erases it.
- With Google sign-in, the world is also saved in the `data` folder of the computer that runs the app, under a scrambled account number. The email address, full name and photo from Google are never saved. The file does contain what the child made: first name, chat with the teacher, stories and drawings. Keep that folder private.
- Deleting a world in the grown-ups panel also deletes it from the `data` folder and from the child's other devices.
- Settings and deleting are behind a sum for grown-ups.
- Every experiment in the Science Lab asks for a grown-up first.

## For developers

```
src/character   the one drawn teacher, its options and the creator
src/teacher     voice, built-in teacher (brain.ts, understand.ts), AI client (ai.ts), chat screen
src/i18n        French and Arabic texts
src/world       welcome, map, missions, treasures, grown-ups panel
src/islands     the eight islands
src/games       shared quiz and puzzle logic
src/data        words, animals, countries, planets, experiments: edit these to add content
src/state       players, saving, stars, missions, trophies
server          serves the app, makes the voice, checks Google sign-in, saves worlds, keeps the AI key away from the browser
```

`npm run dev` starts a live-reloading version on port 5173 (run `npm run server` beside it for the voice, sign-in and AI). `npm test` runs the tests, and fails if a text has no French or Arabic translation.

## Licence

The code is under the [MIT licence](LICENSE). The voice model is not part of this repository and has its own OpenRAIL-M licence.
