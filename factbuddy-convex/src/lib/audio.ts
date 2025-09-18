import audioProcessorUrl from '$lib/resample.js?url';

async function setupMicrophone(socket: WebSocket) {
	const stream = await window.navigator.mediaDevices.getUserMedia({ video: false, audio: true });
	const audioContext = new AudioContext();

	await audioContext.audioWorklet.addModule(audioProcessorUrl);
	const processor = new AudioWorkletNode(audioContext, 'resample-processor', {
		numberOfInputs: 1,
		numberOfOutputs: 1,
		channelCount: 2,
		channelCountMode: 'explicit',
		channelInterpretation: 'speakers'
	});

	const source = audioContext.createMediaStreamSource(stream);

	// Hook up the processor to send audio data to WebSocket
	processor.port.onmessage = (event) => {
		const audioData = event.data;
		if (socket && socket.readyState === WebSocket.OPEN) {
			socket.send(audioData);
		}
	};

	source.connect(processor);
	// Note: Remove the connection to destination to avoid feedback
	// processor.connect(audioContext.destination);

	return { audioContext, stream, processor };
}

type MicrophoneSetup = Awaited<ReturnType<typeof setupMicrophone>>;

export function connectAudioSocket(url: string) {
	console.log('Connecting to WebSocket at', url);
	const socket = new WebSocket(url);
	socket.binaryType = 'arraybuffer';

	let microphoneSetup: MicrophoneSetup | null = null;

	socket.onopen = () => {
		console.log('WebSocket connection established');
		setupMicrophone(socket)
			.then((setup) => {
				microphoneSetup = setup;
				return setup.audioContext.resume();
			})
			.then(() => {
				console.log('Microphone connected and streaming to WebSocket');
			})
			.catch((err) => {
				console.error('Error accessing microphone:', err);
			});
	};

	socket.onmessage = (event) => {
		console.log('Received message:', event.data);
		// Handle incoming audio or control messages here
	};

	socket.onerror = (error) => {
		console.error('WebSocket error:', error);
	};

	socket.onclose = () => {
		console.log('WebSocket connection closed');
		// Clean up microphone resources
		if (microphoneSetup) {
			if (microphoneSetup.stream) {
				microphoneSetup.stream.getTracks().forEach((track) => track.stop());
			}
			if (microphoneSetup.audioContext) {
				microphoneSetup.audioContext.close();
			}
		}
	};

	// Return socket and cleanup function
	return {
		socket,
		disconnect: () => {
			socket.close();
			if (microphoneSetup) {
				if (microphoneSetup.stream) {
					microphoneSetup.stream.getTracks().forEach((track) => track.stop());
				}
				if (microphoneSetup.audioContext) {
					microphoneSetup.audioContext.close();
				}
			}
		}
	};
}

// Example usage:
// const connection = connectToAudioSocket('wss://your-websocket-server.com/audio');
// To disconnect later: connection.disconnect();
