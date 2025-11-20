# Audio WebSocket Streamer - Modular Architecture

A modular, independent audio processing and streaming solution for the browser. Process audio files to specific formats (16kHz, mono, s16le) and stream them over WebSocket as fast as possible.

## Architecture

The solution is split into three independent modules:

### 1. `audio-processor.js` - Audio Processing Pipeline

Handles all audio file processing, resampling, and format conversion.

**Features:**

- Load audio from File or ArrayBuffer
- Resample to any target sample rate (default: 16kHz)
- Convert to mono or any channel configuration
- Output as Int16 (s16le) or Float32
- Frame generation (sync and async)
- Detailed metadata tracking

**Example:**

```javascript
const processor = new AudioProcessor({
  targetSampleRate: 16000,
  targetChannels: 1,
  outputFormat: "int16",
});

const result = await processor.processAudio(audioFile);
console.log(result.metadata);
console.log(result.buffer); // Int16Array
```

### 2. `websocket-streamer.js` - WebSocket Streaming

Handles WebSocket connection and efficient frame streaming.

**Features:**

- Automatic backpressure handling
- Progress tracking and callbacks
- Stream from buffers or async generators
- Connection management
- Detailed statistics

**Example:**

```javascript
const streamer = new WebSocketStreamer({
  url: "ws://localhost:8080",
  onProgress: (progress) => {
    console.log(`${progress.progress}% - ${progress.dataRate} KB/s`);
  },
});

await streamer.connect();
await streamer.streamFrames(audioBuffer, 4096);
streamer.disconnect();
```

### 3. `audio_stream_modular.html` - UI Integration

Demonstrates how to use both modules together in a web interface.

## Audio Processing Pipeline

```
Input Audio File (any format)
    ↓
AudioProcessor.processAudio()
    ↓
Decode with Web Audio API
    ↓
OfflineAudioContext (resampling + channel conversion)
    ↓
Convert Float32 → Int16 (s16le)
    ↓
Output: Int16Array buffer
    ↓
WebSocketStreamer.streamFrames()
    ↓
Split into frames + backpressure handling
    ↓
WebSocket.send() as binary
```

## Usage

### Basic Usage

```javascript
// 1. Process audio
const processor = new AudioProcessor({
  targetSampleRate: 16000,
  targetChannels: 1,
  outputFormat: "int16",
});
const result = await processor.processAudio(file);

// 2. Stream over WebSocket
const streamer = new WebSocketStreamer();
await streamer.connect("ws://localhost:8080");
await streamer.streamFrames(result.buffer, 4096);
streamer.disconnect();
```

### Using the HTML Interface

1. Open `audio_stream_modular.html` in a browser
2. Start the WebSocket server: `node websocket_server.js`
3. Enter WebSocket URL and connect
4. Select an audio file
5. Click "Stream Audio"

### Custom Configuration

```javascript
// Custom audio processing
const processor = new AudioProcessor({
  targetSampleRate: 8000, // 8kHz
  targetChannels: 2, // Stereo
  outputFormat: "float32", // Float32 output
});

// Custom streaming options
const streamer = new WebSocketStreamer({
  url: "ws://localhost:8080",
  backpressureThreshold: 512 * 1024, // 512KB
  onOpen: () => console.log("Connected!"),
  onProgress: (p) => console.log(`${p.progress}%`),
});
```

## API Reference

### AudioProcessor

#### Constructor Options

- `targetSampleRate` (number): Target sample rate in Hz (default: 16000)
- `targetChannels` (number): Number of output channels (default: 1 for mono)
- `outputFormat` (string): 'int16' or 'float32' (default: 'int16')

#### Methods

- `processAudio(input)`: Process audio file or ArrayBuffer
- `getBuffer()`: Get processed audio buffer
- `getMetadata()`: Get processing metadata
- `getFrames(frameSize)`: Get sync generator for frames
- `getFramesAsync(frameSize)`: Get async generator for frames

### WebSocketStreamer

#### Constructor Options

- `url` (string): WebSocket URL (default: 'ws://localhost:8080')
- `backpressureThreshold` (number): Buffer threshold in bytes (default: 1MB)
- `onOpen` (function): Connection opened callback
- `onClose` (function): Connection closed callback
- `onError` (function): Error callback
- `onMessage` (function): Message received callback
- `onProgress` (function): Streaming progress callback

#### Methods

- `connect(url)`: Connect to WebSocket server
- `disconnect()`: Disconnect from server
- `isConnected()`: Check connection status
- `streamFrames(buffer, frameSize)`: Stream audio frames
- `streamFromGenerator(generator)`: Stream from async generator
- `stopStreaming()`: Stop current streaming
- `getStats()`: Get streaming statistics

## Output Format

The default configuration produces:

- **Sample Rate**: 16000 Hz (16kHz)
- **Channels**: 1 (mono)
- **Format**: s16le (signed 16-bit little-endian PCM)
- **Byte Order**: Little-endian (native JavaScript TypedArray)

## Performance

The streaming is optimized for maximum speed:

- No artificial delays
- Efficient backpressure handling
- Binary data transmission
- Minimal memory overhead
- Typical throughput: Limited only by WebSocket connection speed

## Testing

Start the included WebSocket server:

```bash
npm install ws
node websocket_server.js
```

The server logs all received frames and calculates throughput statistics.

## Files

- `audio-processor.js` - Audio processing module
- `websocket-streamer.js` - WebSocket streaming module
- `audio_stream_modular.html` - Web UI using both modules
- `websocket_server.js` - Test WebSocket server
- `usage-examples.js` - Code examples
- `README.md` - This file

## Browser Compatibility

Requires modern browser with:

- Web Audio API
- WebSocket
- ES6+ (async/await, generators)
- TypedArrays

Tested in Chrome, Firefox, Edge, and Safari.

## License

Free to use and modify.
