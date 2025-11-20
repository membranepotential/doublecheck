/**
 * WebSocketStreamer - Independent WebSocket streaming logic
 * Handles connection management and frame streaming
 */
class WebSocketStreamer {
  constructor(options = {}) {
    this.ws = null;
    this.url = options.url || "ws://localhost:8080";
    this.backpressureThreshold = options.backpressureThreshold || 1024 * 1024; // 1MB
    this.isStreaming = false;
    this.stats = {
      framesSent: 0,
      bytesSent: 0,
      startTime: 0,
      endTime: 0,
    };

    // Callbacks
    this.onOpen = options.onOpen || (() => {});
    this.onClose = options.onClose || (() => {});
    this.onError = options.onError || (() => {});
    this.onMessage = options.onMessage || (() => {});
    this.onProgress = options.onProgress || (() => {});
  }

  /**
   * Connect to WebSocket server
   * @param {string} url - WebSocket URL (optional, uses constructor url if not provided)
   * @returns {Promise<void>}
   */
  connect(url) {
    if (url) {
      this.url = url;
    }

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.onOpen();
          resolve();
        };

        this.ws.onerror = (error) => {
          this.onError(error);
          reject(error);
        };

        this.ws.onclose = () => {
          this.onClose();
          this.ws = null;
        };

        this.ws.onmessage = (event) => {
          this.onMessage(event.data);
        };
      } catch (error) {
        this.onError(error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Check if connected
   */
  isConnected() {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Stream audio frames over WebSocket as fast as possible
   * @param {TypedArray} audioBuffer - Audio data to stream
   * @param {number} frameSize - Frame size in bytes
   * @returns {Promise<Object>} - Streaming statistics
   */
  async streamFrames(audioBuffer, frameSize) {
    if (!this.isConnected()) {
      throw new Error("WebSocket is not connected");
    }

    if (this.isStreaming) {
      throw new Error("Already streaming");
    }

    this.isStreaming = true;
    this._resetStats();
    this.stats.startTime = performance.now();

    try {
      const bytesPerSample = audioBuffer.BYTES_PER_ELEMENT;
      const samplesPerFrame = Math.floor(frameSize / bytesPerSample);
      const totalSamples = audioBuffer.length;
      const totalFrames = Math.ceil(totalSamples / samplesPerFrame);

      for (let offset = 0; offset < totalSamples; offset += samplesPerFrame) {
        if (!this.isStreaming) break;

        const end = Math.min(offset + samplesPerFrame, totalSamples);
        const frame = audioBuffer.slice(offset, end);

        // Wait if buffer is getting full (backpressure handling)
        await this._waitForBackpressure();

        // Send frame as binary data
        this.ws.send(frame.buffer);

        this.stats.framesSent++;
        this.stats.bytesSent += frame.byteLength;

        // Report progress
        this.onProgress({
          framesSent: this.stats.framesSent,
          totalFrames: totalFrames,
          bytesSent: this.stats.bytesSent,
          progress: (this.stats.framesSent / totalFrames) * 100,
          dataRate: this._calculateDataRate(),
        });
      }

      this.stats.endTime = performance.now();
      return this.getStats();
    } catch (error) {
      this.onError(error);
      throw error;
    } finally {
      this.isStreaming = false;
    }
  }

  /**
   * Stream from an async generator (e.g., from AudioProcessor.getFramesAsync())
   * @param {AsyncGenerator} frameGenerator - Async generator yielding frames
   * @returns {Promise<Object>} - Streaming statistics
   */
  async streamFromGenerator(frameGenerator) {
    if (!this.isConnected()) {
      throw new Error("WebSocket is not connected");
    }

    if (this.isStreaming) {
      throw new Error("Already streaming");
    }

    this.isStreaming = true;
    this._resetStats();
    this.stats.startTime = performance.now();

    try {
      for await (const frame of frameGenerator) {
        if (!this.isStreaming) break;

        // Wait if buffer is getting full (backpressure handling)
        await this._waitForBackpressure();

        // Send frame as binary data
        this.ws.send(frame.buffer);

        this.stats.framesSent++;
        this.stats.bytesSent += frame.byteLength;

        // Report progress
        this.onProgress({
          framesSent: this.stats.framesSent,
          bytesSent: this.stats.bytesSent,
          dataRate: this._calculateDataRate(),
        });
      }

      this.stats.endTime = performance.now();
      return this.getStats();
    } catch (error) {
      this.onError(error);
      throw error;
    } finally {
      this.isStreaming = false;
    }
  }

  /**
   * Stop streaming
   */
  stopStreaming() {
    this.isStreaming = false;
  }

  /**
   * Wait for WebSocket buffer to clear (backpressure handling)
   * @private
   */
  async _waitForBackpressure() {
    while (this.ws.bufferedAmount > this.backpressureThreshold) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }

  /**
   * Calculate current data rate in KB/s
   * @private
   */
  _calculateDataRate() {
    const elapsed = (performance.now() - this.stats.startTime) / 1000;
    return elapsed > 0 ? this.stats.bytesSent / 1024 / elapsed : 0;
  }

  /**
   * Reset statistics
   * @private
   */
  _resetStats() {
    this.stats = {
      framesSent: 0,
      bytesSent: 0,
      startTime: 0,
      endTime: 0,
    };
  }

  /**
   * Get streaming statistics
   */
  getStats() {
    const duration = (this.stats.endTime - this.stats.startTime) / 1000;
    const averageDataRate =
      duration > 0 ? this.stats.bytesSent / 1024 / duration : 0;

    return {
      framesSent: this.stats.framesSent,
      bytesSent: this.stats.bytesSent,
      duration: duration,
      averageDataRate: averageDataRate,
    };
  }
}

// Export for use in Node.js or as ES module
if (typeof module !== "undefined" && module.exports) {
  module.exports = WebSocketStreamer;
}
