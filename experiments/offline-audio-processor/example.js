/**
 * Example: Using AudioProcessor and WebSocketStreamer independently
 * This demonstrates how the modules can be used outside of the HTML UI
 */

// Example 1: Basic usage with async/await
async function streamAudioFile(file, wsUrl) {
  // Initialize audio processor with custom settings
  const processor = new AudioProcessor({
    targetSampleRate: 16000,
    targetChannels: 1,
    outputFormat: "int16",
  });

  // Initialize WebSocket streamer
  const streamer = new WebSocketStreamer({
    url: wsUrl,
    onProgress: (progress) => {
      console.log(
        `Progress: ${progress.progress?.toFixed(1)}% | Rate: ${progress.dataRate.toFixed(2)} KB/s`,
      );
    },
  });

  try {
    // Step 1: Process audio
    console.log("Processing audio...");
    const result = await processor.processAudio(file);
    console.log("Audio processed:", result.metadata);

    // Step 2: Connect to WebSocket
    console.log("Connecting to WebSocket...");
    await streamer.connect();
    console.log("Connected!");

    // Step 3: Stream the audio
    console.log("Streaming audio...");
    const stats = await streamer.streamFrames(result.buffer, 4096);
    console.log("Streaming complete:", stats);

    // Step 4: Disconnect
    streamer.disconnect();
  } catch (error) {
    console.error("Error:", error);
    streamer.disconnect();
  }
}

// Example 2: Using the frame generator for more control
async function streamWithGenerator(file, wsUrl) {
  const processor = new AudioProcessor({
    targetSampleRate: 16000,
    targetChannels: 1,
    outputFormat: "int16",
  });

  const streamer = new WebSocketStreamer({ url: wsUrl });

  try {
    // Process audio
    await processor.processAudio(file);

    // Connect
    await streamer.connect();

    // Stream using async generator
    const frameGenerator = processor.getFramesAsync(4096);
    await streamer.streamFromGenerator(frameGenerator);

    streamer.disconnect();
  } catch (error) {
    console.error("Error:", error);
    streamer.disconnect();
  }
}

// Example 3: Processing audio only (without streaming)
async function processAudioOnly(file) {
  const processor = new AudioProcessor({
    targetSampleRate: 8000, // Different sample rate
    targetChannels: 2, // Stereo
    outputFormat: "float32", // Different format
  });

  const result = await processor.processAudio(file);

  console.log("Metadata:", result.metadata);
  console.log("Buffer type:", result.buffer.constructor.name);
  console.log("Buffer length:", result.buffer.length);

  // Access frames directly
  for (const frame of processor.getFrames(2048)) {
    console.log("Frame samples:", frame.length);
    // Do something with the frame...
  }
}

// Example 4: Custom WebSocket handling
async function customWebSocketHandling(file, wsUrl) {
  const processor = new AudioProcessor();

  // Set up custom callbacks
  const streamer = new WebSocketStreamer({
    url: wsUrl,
    onOpen: () => console.log("🟢 Connected"),
    onClose: () => console.log("🔴 Disconnected"),
    onError: (error) => console.error("❌ Error:", error),
    onMessage: (data) => console.log("📨 Message:", data),
    onProgress: (progress) => {
      if (progress.totalFrames) {
        const percent = (
          (progress.framesSent / progress.totalFrames) *
          100
        ).toFixed(1);
        process.stdout.write(
          `\rProgress: ${percent}% | ${progress.dataRate.toFixed(2)} KB/s`,
        );
      }
    },
  });

  const result = await processor.processAudio(file);
  await streamer.connect();
  await streamer.streamFrames(result.buffer, 4096);
  console.log("\n✅ Complete!");
  streamer.disconnect();
}

// Example 5: Browser file input usage
function setupBrowserExample() {
  const fileInput = document.getElementById("audioFile");
  const startButton = document.getElementById("startStream");

  startButton.addEventListener("click", async () => {
    const file = fileInput.files[0];
    if (!file) {
      alert("Please select an audio file");
      return;
    }

    await streamAudioFile(file, "ws://localhost:8080");
  });
}

// Example 6: Node.js usage (if adapted for Node)
// Note: This would require adapting the modules to use node-compatible libraries
/*
const fs = require('fs');

async function nodeExample() {
    const audioBuffer = fs.readFileSync('audio.wav');
    const processor = new AudioProcessor();
    const result = await processor.processAudio(audioBuffer.buffer);
    
    // Save processed audio
    fs.writeFileSync('output.raw', Buffer.from(result.buffer.buffer));
}
*/
