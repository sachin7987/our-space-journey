# ✨ One Year Among the Stars — 3D Space Proposal

A cinematic Three.js space journey for your 1-year anniversary proposal:

0. **🔦 The Hunt** — "I hid something in this sky for you." The screen goes dark and she sweeps a flashlight (mouse/finger) across the sky to find **3 hidden star-shards**. Each one whispers a word ("you… are… my whole universe ✦"). Together they forge the **key to your heart** 🗝️.
1. **🚀 Secret Code** — the key fits, but needs the secret code `0628` (her day + your day). Wrong code → the slots shake ("the stars don't recognise that code…").
2. **3…2…1** — countdown, then a **hyperspace warp** through the starfield ("hold my hand…").
3. **🪐 Memory Planets** — the camera flies planet to planet through nebulas. Each glowing planet (some with rings, some with moons) is one chapter of your year together, told on elegant cards.
4. **💗 The Heart Nebula** — thousands of particles swirl and form a **beating 3D heart**, her photo appears in a golden ring: *"every star map still leads me back to you."*
5. **🥺 The Question** — "Do you love me?" with an animated pleading sticker. The *no* button is impossible to press — it flees across the screen and the sticker gets sadder each try ("say YES first, then we'll talk 😝"). *YES* keeps growing.
6. **🎆 She Loves Me!** — fireworks across the galaxy plus a rain of cute WhatsApp-style stickers (😍 🥰 😘 💖 🎉 🤗) for 25 seconds.

Built with [Three.js](https://threejs.org) (loaded from CDN — no build step needed) with real planet texture maps, a textured Sun with corona, bloom post-processing, a crisp 9,000-star field plus Milky Way band, animated Noto emoji stickers, and pointer parallax.

## ✏️ Personalize it (do this first!)

Everything lives in the `CONFIG` block at the top of `main.js`:

```js
CODE: "0628",        // ← the secret code (her day 06 + your day 28)
HER_NAME: "My Love",
YOUR_NAME: "Sachin",
SHARD_WORDS: [ ... ] // ← the 3 words whispered during the hunt
MEMORIES: [ ... ]    // ← 5 planets = 5 chapters of your year. Rewrite with YOUR real memories!
```

The secret code is **`0 6 2 8`**.

**Make the memories yours.** The placeholder chapters (the day you met, first date, etc.) work, but real details — the café name, the song, the inside joke — will make her cry. You can add/remove planets; each one takes a `color`, and optional `ring` / `moon`.

## 🖼️ Her photo

Put her photo at `assets/her-photo.jpg` (it appears inside the golden ring at the heart nebula).

## 🎵 Optional music

Drop a song at `assets/music.mp3` — the ♫ button (top right) plays it. Tip: tell her to turn the sound on before opening the link.

## ▶️ Run it

Needs a local server (ES modules don't run from `file://`):

```bash
cd our-space-journey
python3 -m http.server 8000
# open http://localhost:8000
```

**Preview the whole journey hands-free:** open `http://localhost:8000/#preview` — it auto-enters the code and clicks through every scene so you can watch it like a film before sending it.

## 🌍 Send it to her

Fully static — deploy free:

- **Vercel**: `npx vercel` from this folder
- **Netlify**: drag-and-drop at app.netlify.com/drop

Works on her phone too (touch keypad, runaway button supports touch). Good luck out there, astronaut. 💍
