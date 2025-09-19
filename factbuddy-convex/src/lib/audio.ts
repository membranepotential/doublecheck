import audioProcessorUrl from '$lib/resample.js?url';
import type { Id } from '../convex/_generated/dataModel';
import { useConvexClient } from 'convex-svelte';
import { api } from '../convex/_generated/api';

const AUDIO_FILE = null;
// const AUDIO_FILE = '/audio-example.mp3';

type AudioSetup = {
	audioContext: AudioContext;
	close: () => void;
};

async function initAudioContext(
	socket: WebSocket,
	sourceFunction: (audioContext: AudioContext) => AudioNode
): Promise<AudioSetup> {
	const audioContext = new AudioContext();

	await audioContext.audioWorklet.addModule(audioProcessorUrl);
	const processor = new AudioWorkletNode(audioContext, 'resample-processor', {
		numberOfInputs: 1,
		numberOfOutputs: 0,
		channelCount: 2,
		channelCountMode: 'explicit',
		channelInterpretation: 'speakers'
	});

	const source = sourceFunction(audioContext);
	source.connect(processor);

	processor.port.onmessage = (event) => {
		if (socket && socket.readyState === WebSocket.OPEN) {
			socket.send(event.data);
		}
	};

	audioContext.resume();
	return {
		audioContext,
		close: () => {
			if (audioContext.state !== 'closed') {
				audioContext.close();
			}
		}
	};
}
async function setupMicrophone(socket: WebSocket): Promise<AudioSetup> {
	const stream = await window.navigator.mediaDevices.getUserMedia({ video: false, audio: true });
	const { audioContext, close } = await initAudioContext(socket, (ctx) =>
		ctx.createMediaStreamSource(stream)
	);
	return {
		audioContext,
		close: () => {
			if (stream) {
				stream.getTracks().forEach((track) => track.stop());
			}
			close();
		}
	};
}

async function setupAudioFile(fileUrl: string, socket: WebSocket): Promise<AudioSetup> {
	const response = await fetch(fileUrl);
	const arrayBuffer = await response.arrayBuffer();

	let source: AudioBufferSourceNode | null = null;
	const { audioContext, close } = await initAudioContext(socket, (ctx) => {
		source = ctx.createBufferSource();
		ctx.decodeAudioData(arrayBuffer).then((buffer) => {
			source!.buffer = buffer;
			source!.start(0);
		});
		return source;
	});

	console.log('Audio file playback started');
	return {
		audioContext,
		close: () => {
			if (source) {
				source.stop();
			}
			close();
		}
	};
}

export function connectAudioSocket(session: Id<'sessions'>, url: string) {
	const client = useConvexClient();
	let setup: AudioSetup | null = null;

	console.log('Connecting to WebSocket at', url);
	const socket = new WebSocket(url);
	socket.binaryType = 'arraybuffer';

	socket.onopen = () => {
		console.log('WebSocket connection established');
		(AUDIO_FILE ? setupAudioFile(AUDIO_FILE, socket) : setupMicrophone(socket))
			.then((s) => {
				setup = s;

				console.log('Started streaming to WebSocket');
				console.log('Setup object:', setup);
			})
			.catch((err) => {
				console.error('Error during audio setup:', err);
			});
	};

	socket.onmessage = (event) => {
		const message = JSON.parse(event.data);
		if (message.type == 'transcript' && message.data.is_final) {
			console.log('Received message:', message);
			const caption = {
				session,
				text: message.data.utterance.text,
				start: message.data.utterance.start,
				end: message.data.utterance.end
			};
			client.mutation(api.transcribe.addCaption, caption);
		}
	};

	socket.onerror = (error) => {
		console.error('WebSocket error:', error);
	};

	socket.onclose = () => {
		console.log('WebSocket connection closed');
	};

	return {
		socket,
		disconnect: () => {
			socket.close(1000);
			if (setup) {
				setup.close();
			}
		}
	};
}
