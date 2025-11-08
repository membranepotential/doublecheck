# DoubleCheck Client

A Node.js TypeScript client that mimics a user running a live fact-check session using the DoubleCheck app.

## Features

- 🔐 Authenticates via email/password
- 📝 Creates a live session
- 🎙️ Creates a transcription
- 🔌 Connects to Gladia WebSocket
- 🎵 Streams audio (converts to mono 16kHz PCM)
- 👂 Listens for real-time captions and statements
- 📊 Returns structured JSON with results

## Prerequisites

- Node.js 18+ (for native fetch support)
- FFmpeg (for audio conversion)
- Running DoubleCheck app at `localhost:5173`
- Running Convex backend

### Install FFmpeg

**macOS:**

```bash
brew install ffmpeg
```

**Linux (Debian/Ubuntu):**

```bash
sudo apt-get install ffmpeg
```

**Linux (Arch/Manjaro):**

```bash
sudo pacman -S ffmpeg
```

## Installation

```bash
cd examples/client
npm install
```

## Usage

```bash
npm start <audio-file> [output-file] [options]
```

### Options

- `-s, --speed <number>` - Streaming speed multiplier (0.1-10, default: 1.0)
- `--email <email>` - Authentication email (default: from EMAIL env var)
- `--password <password>` - Authentication password (default: from PASSWORD env var)
- `--no-ui` - Disable terminal UI (use simple console output)
- `-h, --help` - Display help
- `-V, --version` - Display version

### Examples

**Basic usage with fancy terminal UI:**

```bash
npm start -- "../lemonade-stand-lina-khan.what-is-ftc.mp3"
# Note: The -- is required to pass arguments through npm
# Creates: results-2025-11-08T02-35-00-000Z.json
# Shows live UI with scrolling captions and statements
```

**Or use tsx directly (recommended):**

```bash
npx tsx index.ts "../lemonade-stand-lina-khan.what-is-ftc.mp3"
```

**Specify output file:**

```bash
npx tsx index.ts audio.mp3 results.json
```

**Stream at 2x speed:**

```bash
npx tsx index.ts audio.mp3 --speed 2.0
# or
npx tsx index.ts audio.mp3 -s 2.0
```

**Combine options:**

```bash
npx tsx index.ts audio.mp3 results.json --speed 2.0
```

**Custom credentials:**

```bash
npx tsx index.ts audio.mp3 --email user@example.com --password secret
# or via environment
EMAIL="user@example.com" PASSWORD="secret" npx tsx index.ts audio.mp3
```

**Disable UI (simple console output):**

```bash
npx tsx index.ts audio.mp3 --no-ui
```

## How It Works

### 1. Authentication Flow

```
POST /api/auth/sign-in/email
  → Returns session_token cookie

GET /api/auth/convex/token
  → Returns Convex JWT token
```

### 2. Session Creation

Uses Convex mutation to create a live session:

```typescript
const sessionId = await client.mutation(api.session.create, {
  sourceType: "live",
});
```

### 3. Transcription Initialization

Creates a transcription which initializes Gladia:

```typescript
await client.mutation(api.transcribe.live.create, {
  sessionId,
});
```

This triggers Gladia to return a WebSocket URL for streaming audio.

### 4. Audio Streaming

The audio file is converted and streamed in real-time using FFmpeg:

- **Format**: PCM (16-bit signed little-endian)
- **Sample Rate**: 16kHz
- **Channels**: Mono (1)
- **Streaming**: Real-time (`-re` flag) to simulate live audio

The PCM data is streamed directly to the Gladia WebSocket at native playback speed.

### 5. Real-time Updates

The client subscribes to Convex queries for real-time updates:

**Captions**: Real-time transcription snippets

```typescript
client.onUpdate(api.caption.list, { sessionId }, (captions) => {
  // Handle new captions
});
```

**Statements**: Fact-checkable claims extracted by AI

```typescript
client.onUpdate(api.statement.list, { sessionId }, (statements) => {
  // Handle new statements
});
```

**Session State**: Tracks completion and fact-check status

```typescript
client.onUpdate(api.session.view, { sessionId }, (session) => {
  // Check if audio is done AND all statements are fact-checked
  const allChecked = session.statements.every((s) => s.check !== undefined);
  if (session.state === "completed" && allChecked) {
    // All processing complete
  }
});
```

The script waits for:

1. Audio streaming to complete
2. Session state to be 'completed'
3. All statements to have fact-check results

This ensures you get complete, fact-checked results before the script exits.

### 6. Output

The script outputs results to both console and a JSON file:

```json
{
  "session": "k1234567890abcdef",
  "transcription": "k9876543210fedcba",
  "captions": [
    {
      "_id": "...",
      "session": "...",
      "text": "The Eiffel Tower is 324 meters tall",
      "start": 0,
      "end": 3000,
      "final": true
    }
  ],
  "statements": [
    {
      "_id": "...",
      "session": "...",
      "topic": "Eiffel Tower",
      "claim": "The Eiffel Tower is 324 meters tall",
      "check": {
        "factual": "confirmed",
        "conclusion": "The Eiffel Tower is indeed 324 meters tall...",
        "sources": [...]
      }
    }
  ]
}
```

## Progress Updates

The script provides real-time progress updates:

```
🔐 Authenticating...
✅ Authenticated successfully
📝 Creating session...
✅ Session created: k1234567890abcdef
🎙️  Creating transcription...
✅ Transcription initialized
🔌 Connected to WebSocket
🎵 Converting and streaming audio in real-time...
▶️  Audio streaming started
👂 Listening for captions and statements...
💬 Caption: "The Eiffel Tower is 324 meters tall"
📋 Statement: Eiffel Tower - The Eiffel Tower is 324 meters tall
✅ Audio streaming completed
🎬 Audio streaming finished, waiting for all statements to be fact-checked...
   ✓ Fact-check complete for: Eiffel Tower
     confirmed - The Eiffel Tower is indeed 324 meters tall...
⏳ Waiting for fact-checks... (1/3 complete)
✅ All 3 statements have been fact-checked
🏁 Processing complete
🔒 Closing WebSocket with code 1000 (normal closure)
📊 Final Result:
{...}
💾 Results written to: results-2025-11-08T02-35-00-000Z.json
```

## Troubleshooting

### FFmpeg not found

Make sure FFmpeg is installed and available in your PATH:

```bash
ffmpeg -version
```

### Connection refused

Ensure the DoubleCheck app is running:

```bash
cd app-convex
npm run dev
```

And Convex is running in another terminal:

```bash
cd app-convex
npx convex dev
```

### Authentication failed

Check your credentials:

- Default: `felix.peppert@pm.me` / `password1`
- Or set via environment: `EMAIL` and `PASSWORD`

### WebSocket timeout

The transcription initialization can take a few seconds. If it times out after 15 seconds, check:

- Gladia API key is configured in Convex
- Gladia service is responding

## Architecture

```
┌─────────────┐
│ Audio File  │
└──────┬──────┘
       │
       │ FFmpeg converts to
       │ mono 16kHz PCM
       ▼
┌─────────────────┐
│  DoubleCheck    │
│     Client      │
└────────┬────────┘
         │
         ├─── HTTP ───► /api/auth/sign-in/email
         │              (Get session token)
         │
         ├─── HTTP ───► /api/auth/convex/token
         │              (Get Convex JWT)
         │
         ├─── Convex ─► api.session.create
         │              (Create session)
         │
         ├─── Convex ─► api.transcribe.live.create
         │              (Init Gladia, get WS URL)
         │
         ├─── WebSocket ► wss://api.gladia.io/...
         │              (Stream PCM audio)
         │
         ├─── Convex ─► api.caption.list (subscribe)
         │   Subscribe   (Real-time captions)
         │
         ├─── Convex ─► api.statement.list (subscribe)
         │   Subscribe   (Real-time statements)
         │
         └─── Convex ─► api.session.view (subscribe)
             Subscribe   (Session state)
```

## API Reference

### Class: DoubleCheckClient

#### Methods

- `authenticate(email: string, password: string): Promise<void>`
  - Authenticates with the app and gets Convex token

- `createSession(): Promise<Id<'sessions'>>`
  - Creates a new live session

- `createTranscription(sessionId: Id<'sessions'>): Promise<void>`
  - Initializes Gladia transcription for the session

- `getWebSocketUrl(sessionId: Id<'sessions'>): Promise<string>`
  - Retrieves the Gladia WebSocket URL

- `streamAudio(audioFilePath: string, websocketUrl: string): Promise<void>`
  - Converts and streams audio to Gladia WebSocket

- `listenForUpdates(sessionId: Id<'sessions'>): Promise<void>`
  - Subscribes to captions, statements, and session state

- `run(audioFilePath: string): Promise<void>`
  - Orchestrates the entire flow

## License

Same as parent project.
