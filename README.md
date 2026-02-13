# 🎸 Rock & Rewind

A "Name That Tune" music quiz game with Spotify integration + synth fallback.

## Quick Deploy to Vercel

1. **Unzip** this project
2. Push to a GitHub repo, or drag the folder into [vercel.com/new](https://vercel.com/new)
3. Vercel auto-detects Vite — just click **Deploy**
4. Done! Your game is live.

## Spotify Setup

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Create a new app (any name)
3. In the app settings, add this **Redirect URI**:
   ```
   https://YOUR-VERCEL-URL.vercel.app/callback
   ```
4. Copy your **Client ID**
5. Paste it in the game's setup screen

### Optional: Use Environment Variable

Instead of pasting the Client ID each time, set it as a Vercel env var:

```
VITE_SPOTIFY_CLIENT_ID=your_client_id_here
```

## How It Works

- **With Spotify**: Plays real 30-second song previews with blurred album art
- **Without Spotify**: Plays synthesized melodies of famous riffs using Tone.js
- 20 classic rock & 80s/90s songs with melody data
- Points based on speed (Spotify) or number of listens (synth)
- Lyric hints (-100 pts) and year hints (-50 pts)
- Streak tracking and end-of-game ranking

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:5173

For Spotify locally, add `http://localhost:5173/callback` as a Redirect URI in your Spotify app.

## Tech Stack

- Vite + React
- Tone.js (synth audio)
- Spotify Web API (OAuth PKCE, no backend needed)
