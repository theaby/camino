# Camino

A small, installable web app for speaking and reading Spanish a little every day. Lessons run in the browser. Without a Firebase project, progress stays in `localStorage` on that device. With Firebase configured, people can sign in and keep the same XP, streak, finished lessons, and review cards on every device. Guest practice still works, and the first sign-in on a device folds that guest progress into the account.

The course is a path of short lessons (about ten exercises): multiple choice, word banks, typing, matching, listening (Spanish text-to-speech), dictation (hear a sentence and type it), and speaking (speech recognition, with a skip when the browser cannot do it). Short illustrated stories with the Camino cast give reading and listening practice between lessons.

Live site: <https://theaby.github.io/camino/>. The previous address, <https://theaby.github.io/learn-spanish/>, no longer works. The source is <https://github.com/theaby/camino>.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints. The app is served under `/camino/` so asset paths match GitHub Pages, for example `http://localhost:5173/camino/`.

```bash
npm test
npm run build
npm run preview
```

## Levels

The path runs from A1 through C2. The original twelve lessons stay first, with the same ids, so saved progress still lines up. Later lessons add the preterite and imperfect, future and conditional, perfect tenses, the subjunctive, C1 discourse, and a C2 mastery band (cohesion, idioms, genres, hedging, editing). Optional polish units cover light pronunciation drills, culture and sociocultural notes, voseo awareness, and timed DELE-style mock papers; they never block path progress. [CURRICULUM.md](CURRICULUM.md) maps each unit to its CEFR level and to the Instituto Cervantes Plan Curricular. Typed answers that leave out an accent still count, and the lesson says so. ñ stays ñ.

`npm test` includes a course check: unique ids, answers that are actually among the options, word-bank tiles that include the answer, vocabulary that is used, and no wrong options that give the answer away (nonsense such as “Clarity is banned” or junk endings such as “dijo que ayer solo”). A wrong option should be a near miss: another tense, person, or mood, or a close word. `npm run validate` runs that check on its own.

From the path, **Find your level** is a short placement check: five items per level, drawn from a bank of ten. It marks earlier levels done without changing XP. **Test out** does the same for one level: ten items drawn from a bank of fourteen, and eight must be right. Each run draws a new set and shuffles the options.

## How practice works

- **Review covers everything you practice.** Every word you answer gets a review card, right or wrong. Word-bank, conjugation, and typed-sentence exercises get a card of their own, so whole sentences and verb forms come back too. Cards are scheduled with [FSRS](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm) (v4.5 default weights): each item returns around the time you are likely to forget it, and a miss brings it back the same day. The scheduler is in [`src/lib/srs.ts`](src/lib/srs.ts).
- **Misses come back in the lesson.** A missed exercise returns once at the end of the lesson, as on other language apps. The repeat does not change the score or XP. Timed mock papers do not repeat.
- **Every attempt is shuffled.** Lesson order changes each time, but the first exercise that uses a word still comes before the others that use it. Answer options, word tiles, and match pairs are reshuffled too. Timed papers keep their written order.
- **Replays pay less.** A lesson you have finished pays 3 XP per correct answer instead of 10, and no completion bonus.
- **Tap a word for its meaning.** Spanish prompts, reading passages, and story lines underline the words and phrases the course knows. Tapping one shows its English meaning, so a new word never blocks the exercise.
- **Dictation in most lessons.** Most lessons end with one dictation item built from a sentence the lesson already teaches, with Play and Slow buttons. Case and punctuation are ignored, a missing accent counts and is flagged, and a missed dictation comes back in Review. Timed papers and lessons that already have twelve items have none. The generator is [`src/data/dictation.ts`](src/data/dictation.ts).
- **Streak freezes.** One freeze is earned every seven streak days, and up to two are held. A freeze covers a missed day automatically, so the streak keeps going.
- **Audio is Latin American Spanish.** Listening and speaking prefer an es-MX, es-US, or es-419 voice and recognize speech as es-MX. Spain forms are named in the lessons, not practiced.

## Stories and the cast

The **Stories** tab holds short read-and-listen scenes in [`src/data/stories.ts`](src/data/stories.ts). Each opens once a named lesson is finished. Lines are spoken in the speaker's own voice (a pitch and rate per character), every word can be tapped, and questions between lines must be answered before the story goes on. A first read gives 20 XP and counts toward the streak; a replay gives 5.

The cast is drawn as SVG and animated with CSS, so it stays sharp and light: Cami the eagle ([`Eagle.tsx`](src/components/characters/Eagle.tsx)), and Lucía, Mateo, Doña Rosa, and Diego ([`Person.tsx`](src/components/characters/Person.tsx), [`cast.ts`](src/components/characters/cast.ts)). Moods (idle, talk, cheer or happy, worried) are set with `data-mood`, and each of Cami's moods reads in a still frame. Animation stops when the device asks for reduced motion. Cami reacts to every checked answer and to the end of a round.

To add a story, append it to `stories` with a stable id, a level, the lesson that opens it, and its steps (`line` for a spoken line, `ask` for a question). `npm test` checks that every answer is among its options, every speaker is in the cast, and every unlocking lesson exists.

## Daily reminders

The **You** screen has a daily reminder at a chosen time, in up to three forms:

- **Push reminder** (signed in) arrives at that time even when Camino is closed, and only on days without practice. The reminder server in [`functions/`](functions/) checks the account's synced progress, so guests don't get this one. On iPhone and iPad, Camino must be added to the Home Screen and opened from there (iOS 16.4 or later).
- **Add to calendar** downloads a repeating daily event with an alert (an `.ics` file). It works on any phone or computer and arrives even when Camino is closed, including on days you already practiced.
- **Notification** fires only while Camino is open or in the background on that device, once a day, and only before any practice that day. It is hidden while push reminders are on, so nobody gets two.

Tapping any notification opens Camino ([`public/notify-sw.js`](public/notify-sw.js)).

Progress saved by older versions is upgraded when it loads. Each old review card keeps its due date and miss count. XP, streak, and finished lessons do not change.

## Add a unit

Course content lives in [`src/data/course.ts`](src/data/course.ts).

1. Add vocabulary the exercises should schedule for review to the `vocab` array (`id`, Spanish `es`, English `en`).
2. Append a unit to `course`. Give it a stable `id`, a title, a one-line description, and an accent color.
3. Add lessons of about ten exercises. Keep lesson ids stable: they are the keys stored when someone finishes a lesson.
4. Mix the exercise helpers: `choice`, `bank`, `typeIn`, `match`, `listen`, and `say`. A dictation item is added for you from the first `say` or `listen` sentence of two to eight words.

A choice exercise looks like this:

```ts
choice(
  'greetings-hello-1',
  'en-es',
  'Hello',
  'Hola',
  ['Hola', 'Adiós', 'Gracias', 'Por favor'],
  ['hola'],
)
```

`npm test` checks that every lesson is a reasonable length, every answer is actually one of the options, word-bank tiles include the answer, and every vocab id exists.

A typed answer that leaves out an accent still counts, and the lesson says so. `ñ` stays `ñ`. `¿` and `¡` are optional.

## Accounts with Firebase

Camino uses Firebase Authentication (email/password and Google) and one Cloud Firestore document per person at `users/{uid}`. That document is the same progress record as guest mode: XP, streak, finished lesson ids, and review cards. Placement and test-out only add lesson ids, and those ids are written to the same document. The first sign-in folds the guest record in, including those ids, without adding XP for a lesson that was granted rather than played. Later sign-ins add only what changed on the device. Hearts are only for the lesson you’re in, so they are not stored. Each device with push reminders on also has a small document at `users/{uid}/push/{deviceId}` (its push subscription, reminder time and time zone).

The public web config for project `camino-ce661` lives in [`src/lib/firebase-config.ts`](src/lib/firebase-config.ts). Production builds use it. A complete `VITE_FIREBASE_*` set, from the environment or from GitHub Actions variables, replaces it. `npm run dev` without those variables stays guest-only. `npm run dev:emulator` still talks to the local emulators.

### Try it locally with the emulators

Java 21 or newer is required.

```bash
npm install
npm run emulators
```

In another terminal:

```bash
npm run dev:emulator
```

Open the printed URL (`/camino/`). The Auth emulator is on port 9099 and Firestore on 8080. Password-reset emails show up in the emulator UI at <http://127.0.0.1:4000>, not in a real inbox.

```bash
npm test
npm run test:rules
```

`test:rules` starts the Firestore emulator and checks that a signed-in user can only read and write `users/{their uid}`.

### Project camino-ce661

The Firebase project already exists. Production builds sign in against it without any Actions variables. On that project:

1. **Build → Authentication → Sign-in method**: Email/Password (the first switch only) and Google.
2. **Authentication → Settings → Authorized domains**: `theaby.github.io`. `localhost` is already there.
3. **Build → Firestore Database**: a database in production mode. Deploy the checked-in rules so they replace the default lock-down:

```bash
npx firebase login
npx firebase deploy --only firestore:rules
```

[`.firebaserc`](.firebaserc) sets the default project to `camino-ce661`, so that deploy targets it. `demo-camino` is only the emulator project used by `npm run dev:emulator` and `npm run test:rules`.

To point a build at a different Firebase project, set all four of `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID`. Optional: `VITE_FIREBASE_STORAGE_BUCKET` and `VITE_FIREBASE_MESSAGING_SENDER_ID`. Copy [`.env.example`](.env.example) to `.env.local` for a local override, and do not set `VITE_FIREBASE_USE_EMULATOR` in that file. The same names can be GitHub Actions variables; the Pages workflow passes them through, and a blank variable leaves the committed config in place.

Sign-up on <https://theaby.github.io/camino/> uses `camino-ce661`. A guest who already practiced on that browser keeps those lessons when they create an account.

### Push reminders

The reminder server is one scheduled Cloud Function, `sendReminders` in [`functions/src/index.ts`](functions/src/index.ts). Every five minutes it finds devices whose reminder time has passed, reads `lastPractice` from `users/{uid}`, and sends a Web Push message if that day (in the device's time zone) has no practice and no reminder yet. Then it schedules the next one for the same local time tomorrow, which handles daylight saving changes. Subscriptions the browser has dropped are deleted. The scheduling rules are in [`functions/src/schedule.ts`](functions/src/schedule.ts) and run with `npm test`.

Cloud Functions need the Blaze (pay-as-you-go) plan. At Camino's size the use stays inside the no-cost quotas: about 8,900 runs a month against 2 million free invocations, one of the three free Cloud Scheduler jobs, and a few Firestore reads per reminder. Set a budget alert in the Google Cloud console (Billing → Budgets & alerts), for example $1 a month. If the project is on a Google Cloud free trial, upgrade the billing account to a paid account before the trial ends, or the function stops.

One-time setup:

1. Make a VAPID key pair: `npx web-push generate-vapid-keys`.
2. Store the private key as a secret on the server. The public key is derived from it, so it is the only secret:

   ```bash
   npx firebase functions:secrets:set VAPID_PRIVATE_KEY
   ```

3. Put the public key in `VAPID_PUBLIC_KEY` in [`src/lib/push.ts`](src/lib/push.ts) (it is public; camino-ce661's key is already there), or set a `VITE_VAPID_PUBLIC_KEY` Actions variable. Without a public key, the Push reminder switch stays hidden.
4. Deploy the function, rules and index:

   ```bash
   npm --prefix functions install
   npx firebase deploy --only functions,firestore
   ```

   The first deploy asks to enable the Cloud Functions, Cloud Build, Artifact Registry, Cloud Scheduler and Secret Manager APIs, and offers an Artifact Registry clean-up policy. Accept it so old function images don't build up.

Logs are in the Firebase console under **Functions → Logs**, or with `npx firebase functions:log`.

### Spending kill switch

A second function, `stopBillingOverBudget`, switches billing off for `camino-ce661` once a month's actual cost reaches the project's budget (for example $5). The budget publishes its status to the `billing-budget` Pub/Sub topic several times a day. Below the budget the function only logs it. At 100% it unlinks the project from its billing account through the Cloud Billing API ([Google's guide](https://cloud.google.com/billing/docs/how-to/disable-billing-with-notifications)).

With billing off, the project is back on the free Spark limits: sign-in, Firestore and the website keep working within those limits, but Cloud Functions stop, so push reminders stop until billing is linked again. Budget data lags by a few hours, so the final bill can end slightly above the budget.

One-time setup:

1. Create a service account with ID `billing-guard` and the **Project Billing Manager** role (Google Cloud console → IAM & Admin → Service accounts → Create service account). The function runs as this account, so only it can unlink billing.
2. Enable the Cloud Billing API (APIs & Services → Library → Cloud Billing API).
3. Deploy: `npx firebase deploy --only functions`. This creates the `billing-budget` topic.
4. In Billing → Budgets & alerts, edit the budget, tick **Connect a Pub/Sub topic to this budget**, pick `camino-ce661` and `billing-budget`, and save.

To check it without spending anything, publish `{"costAmount": 1, "budgetAmount": 5, "currencyCode": "USD"}` to the topic (Pub/Sub → Topics → billing-budget → Messages → Publish message). The log shows "Under budget, billing stays on".

To turn billing back on, link the billing account again under Billing → Account management (or **Modify billing** in the Firebase console's Usage and billing page), then run `npx firebase deploy --only functions` if reminders don't resume.

## GitHub Pages

Pushes to `main` run [`.github/workflows/pages.yml`](.github/workflows/pages.yml), which builds `dist` and deploys it with GitHub Actions. The site is <https://theaby.github.io/camino/>. The Vite `base` in `vite.config.ts` is `/camino/`, and the manifest `start_url` and `scope` use that same path. The production build includes the `camino-ce661` web config. The Pages workflow still passes `VITE_FIREBASE_*` repository variables through, and a complete set replaces that config.

Pages on the free plan needs a public repository. Speech recognition is best in Chrome or Edge. Safari and Firefox can still play Spanish audio, and every speaking exercise can be skipped without losing a heart. After the first visit, the service worker caches the app for offline use.
