import { useConvexClient } from 'convex-svelte';
import type { ConvexClient } from 'convex/browser';
import { api } from '../convex/_generated/api';
import type { Id } from '../convex/_generated/dataModel';

export class TranscriptionSocket {
	session: Id<'sessions'>;
	client: ConvexClient;
	socket: WebSocket;

	constructor(url: string, session: Id<'sessions'>) {
		this.session = session;
		this.client = useConvexClient();

		this.socket = new WebSocket(url);
		this.socket.onopen = this.handleOpen.bind(this);
		this.socket.onmessage = this.handleMessage.bind(this);
		this.socket.onerror = this.handleError.bind(this);
		this.socket.onclose = this.handleClose.bind(this);
	}

	send(data: ArrayBuffer) {
		if (this.socket.readyState === WebSocket.OPEN) {
			this.socket.send(data);
		}
	}

	close() {
		if (this.socket.readyState === WebSocket.OPEN) {
			this.socket.close(1000);
		}
	}

	handleOpen() {
		console.log('WebSocket connection established');
	}

	handleMessage(event: MessageEvent) {
		const message = JSON.parse(event.data);
		if (message.type == 'transcript') {
			// console.debug('Received message:', message);
			const caption = {
				session: this.session,
				id: message.data.id,
				final: message.data.is_final,
				text: message.data.utterance.text.trim(),
				start: message.data.utterance.start,
				end: message.data.utterance.end
			};
			this.client.mutation(api.caption.upsert, caption);
		}
	}

	handleError(error: Event) {
		console.error('WebSocket error:', error);
	}

	handleClose() {
		console.log('WebSocket connection closed');
	}
}
