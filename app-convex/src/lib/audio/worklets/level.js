export function calculateLevel(samples) {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / samples.length);
}

class LevelProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
  }

  process(inputs, outputs, _parameters) {
    const input = inputs[0];

    // Handle case where there's no input
    if (!input || !input[0] || input[0].length === 0) {
      return true;
    }

    const inputChannel = input[0];
    const level = calculateLevel(inputChannel);
    this.port.postMessage({ type: 'level', level });

    // Copy input to output (passthrough)
    const output = outputs[0];
    if (output && output[0]) {
      output[0].set(inputChannel);
    }

    return true;
  }
}

registerProcessor('level-processor', LevelProcessor);
