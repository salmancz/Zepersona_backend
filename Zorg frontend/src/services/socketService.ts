import { io, Socket } from 'socket.io-client';
import { User, Message } from '../api/chatApiSlice';

export interface SocketMessage {
	user: string;
	message: string;
	content: string[];
	createdAt: string;
}

export interface RoomWelcome {
	message: string;
	data: {
		roomDetails: {
			roomId: string;
			users: User[];
		};
		recentMessages: Message[];
		activeUsers: string[];
	};
}

type SocketEventCallback =
	| ((data: RoomWelcome) => void)
	| ((message: SocketMessage) => void)
	| ((message: Message) => void)
	| ((error: { message: string }) => void)
	| ((users: string[]) => void);

class SocketService {
	private socket: Socket | null = null;
	private isConnected: boolean = false;
	private pendingListeners: Array<{
		event: string;
		callback: SocketEventCallback;
	}> = [];

	connect(token: string): Promise<void> {
		return new Promise((resolve, reject) => {
			if (this.socket?.connected) {
				this.isConnected = true;
				resolve();
				return;
			}

			// Disconnect any existing socket first
			if (this.socket) {
				this.socket.disconnect();
			}

			const socketUrl =
				import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

			this.socket = io(socketUrl, {
				extraHeaders: {
					Authorization: `Bearer ${token}`,
				},
				transports: ['polling', 'websocket'], // Try polling first as it's more reliable for headers
				timeout: 20000, // 20 second timeout
			});

			// Attach any pending listeners immediately after socket creation
			this.attachPendingListeners();

			this.socket.on('connect', () => {
				this.isConnected = true;

				resolve();
			});

			this.socket.on('connect_error', (error) => {
				this.isConnected = false;
				reject(error);
			});

			this.socket.on('disconnect', () => {
				this.isConnected = false;
			});

			this.socket.on('error', (error) => {
				console.error('SocketService: Socket error:', error);
			});
		});
	}

	private attachPendingListeners(): void {
		if (this.socket && this.pendingListeners.length > 0) {
			this.pendingListeners.forEach(({ event, callback }) => {
				this.socket!.on(event, callback as (...args: unknown[]) => void);
			});
			// Don't clear pending listeners in case we need to reattach later
		}
	}

	private addOrUpdateListener(
		event: string,
		callback: SocketEventCallback,
	): void {
		// Add to pending listeners first
		this.removePendingListener(event); // Remove any existing listener for this event
		this.pendingListeners.push({ event, callback });

		// If socket exists, attach immediately
		if (this.socket) {
			this.socket.off(event); // Remove any existing listener
			this.socket.on(event, callback as (...args: unknown[]) => void);
		}
	}

	private removePendingListener(event: string): void {
		this.pendingListeners = this.pendingListeners.filter(
			(l) => l.event !== event,
		);
	}

	private removeAllListeners(event: string): void {
		this.removePendingListener(event);
		if (this.socket) {
			this.socket.off(event);
		}
	}

	disconnect(): void {
		if (this.socket) {
			this.socket.disconnect();
			this.socket = null;
			this.isConnected = false;
		}
	}

	joinRoom(roomId: string): void {
		if (this.socket && this.isConnected) {
			this.socket.emit('room:join', roomId);
		}
	}

	sendMessage(roomId: string, message: string, content: string[] = []): void {
		if (this.socket && this.isConnected) {
			this.socket.emit('message:send', roomId, message, content);
		}
	}

	onRoomWelcome(callback: (data: RoomWelcome) => void): void {
		this.addOrUpdateListener('room:welcome', callback);
	}

	onNewMessage(callback: (message: SocketMessage) => void): void {
		this.addOrUpdateListener('message:onnew', callback);
	}

	onMessageSent(callback: (message: Message) => void): void {
		this.addOrUpdateListener('message:sent', callback);
	}

	onMessageError(callback: (error: { message: string }) => void): void {
		this.addOrUpdateListener('message:error', callback);
	}

	onActiveUsers(callback: (users: string[]) => void): void {
		this.addOrUpdateListener('room:active:users', callback);
	}

	offRoomWelcome(): void {
		this.removeAllListeners('room:welcome');
	}

	offNewMessage(): void {
		this.removeAllListeners('message:onnew');
	}

	offMessageSent(): void {
		this.removeAllListeners('message:sent');
	}

	offMessageError(): void {
		this.removeAllListeners('message:error');
	}

	offActiveUsers(): void {
		this.removeAllListeners('room:active:users');
	}

	getConnectionStatus(): boolean {
		return this.isConnected && this.socket?.connected === true;
	}

	forceReconnect(token: string): Promise<void> {
		this.disconnect();
		return this.connect(token);
	}
}

export default new SocketService();
