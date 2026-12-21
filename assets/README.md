# Media & Customization Assets

## 1. Guest Invite Codes (`guests.json`)
Edit `guests.json` in the project root.
- **Keys must be strictly lowercase** (e.g., `"mahima"`, `"dhruv"`, `"shukla"`, `"haribhakti"`).
- Direct invite links support `?code=<lowercase-code>` (e.g., `https://your-site.com/?code=mahima`).

## 2. Images (`assets/images/`)
- `bride.jpeg` & `groom.jpeg` — Real portraits displayed in the Hero section.
- `couple.jpeg` — Real couple photo featured in the Hero centerpiece (you can also drop `couple-photo.jpg/.png` to override it).
- `bride_namaste.png` & `groom_namaste.png` — Transparent PNG fallbacks for the Namaste welcome overlay.
- `mandala-gold-clean.png` — Transparent golden paisley mandala used in the orbital backdrop and spinning `MusicToggle`.

## 3. Videos & Audio (`assets/videos/` & `assets/audio/`)
- `assets/videos/bride&groom_namaste.mp4` — Played with transparent exterior background in the Curtain Reveal overlay.
- **Per-Event Videos** (drop these filenames in `assets/videos/` and they automatically activate inside each event's card):
  - `day1-manglik.mp4` (or `.webm` / `.mov`) — Day 1 Morning: Manglik Prasang (Ganesh Sthapana & Mandap Muhrat)
  - `day1-mehendi.mp4` (or `.webm` / `.mov`) — Day 1 Evening: Mehendi Rasam
  - `day2-haldi.mp4` (or `.webm` / `.mov`) — Day 2: Shubh Mangal Aarambh (Grahshanti & Haldi)
  - `day3-sangeet.mp4` (or `.webm` / `.mov`) — Day 3: Sangeet Soirée
  - `day4-vivah.mp4` (or `.webm` / `.mov`) — Day 4: Shubh Vivah (Jaan Swagat & Hast Melap)
- **Background Music (`assets/audio/`)**:
  - `wedding-music.mp3` (or `.m4a`, `.ogg`, `.wav`) — Main wedding music played from the Guest Gate, Hero Welcome, Dear Daughter, Blessings, and RSVP.
  - `itinerary-music.mp3` (optional; any filename containing `itinerary`, `event`, `events`, or `schedule` — e.g., `event-music.mp3`) — Different music track that crossfades in automatically while browsing the Events Itinerary.

## 4. Sacred Icons & Website Tab Icon (`assets/icons/`)
- `favicon.png` (or `.jpg`, `.jpeg`, `.webp`, `.svg`, `.ico`) — Custom browser tab icon (auto-detected; defaults to `sathiya.svg` until uploaded).
- `ganesha-idol.jpg` — Center Sacred Header idol (`|| Jay Shree Ganeshay Namah ||`)
- `sathiya.svg` — Sacred Sathiya accents flanking Lord Ganesha

## 5. Collecting Guest Blessings (Typed, Audio & Video)
- Guest submissions from the **Blessings** section (`POST /api/blessings`) are saved automatically in `collected-blessings/blessings.json` and `collected-blessings/{Audio,Video,Text}/`.
- **View All Collected Blessings**: Open `?host=blessings` (e.g., `http://127.0.0.1:5173/?host=blessings`).
- **Production Node Hosting**: Run `npm run build` then `npm run serve:blessings` (`server/blessings-server.mjs`).
- **Static CDN Hosting**: Set `VITE_GOOGLE_DRIVE_SCRIPT_URL` in `.env` (or edit `src/data/blessingsConfig.js`) to point to your cloud endpoint.
