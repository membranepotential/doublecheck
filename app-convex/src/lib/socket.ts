import { useConvexClient } from 'convex-svelte';
import type { ConvexClient } from 'convex/browser';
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

	handleError(error: Event) {
		console.error('WebSocket error:', error);
	}

	handleClose() {
		console.log('WebSocket connection closed');
	}
}
