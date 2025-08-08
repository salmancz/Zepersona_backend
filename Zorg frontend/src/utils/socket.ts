import { useEffect, useState, useCallback } from 'react';
import io, { Socket } from 'socket.io-client';
import { MessageType, User } from '@/components/ui/ChatComponent';
import message from '../../public/message.mp3';

export const useSocket = (token: string, userId?: string) => {
	const roomId = '';
	const [socket, setSocket] = useState<Socket | null>(null);
	const [messages, setMessages] = useState<MessageType[]>([]);
	const [users, setUsers] = useState<User[]>([]);
	const [activeUsers, setActiveUsers] = useState<string[]>([]);

	const addMessages = (messages: MessageType[]) => {
		setMessages((prevMessages) => [...messages, ...prevMessages]);
	};

	const sendMessage = useCallback(
		(messageContent: string, isFile: boolean = false, fileURL?: string) => {
			if (socket) {
				const newMessage: MessageType = {
					isSelf: true,
					time: new Date(),
					text: messageContent,
					userId: userId ?? '',
					...(isFile && { content: [fileURL as string] }),
				};
				if (isFile) {
					socket.emit('message:send', 'roomid', '', fileURL);
				} else {
					socket.emit('message:send', 'roomid', messageContent);
				}
				setMessages((prev) => [...prev, newMessage]);
			}
		},
		[socket]
	);

	useEffect(() => {
		const newSocket = io(process.env.VITE_API_BASE_URL as string, {
			extraHeaders: {
				Authorization: `Bearer ${token}`,
			},
		});

		setSocket(newSocket);

		newSocket.on('connect', () => {
			if (roomId) {
				newSocket.emit('room:join', roomId as string);
			}
		});

		newSocket.on('room:welcome', (data) => {
			setUsers(data?.data?.roomDetails?.users);
			const messages = data?.data?.recentMessages?.map(
				(message: {
					user: string;
					createdAt: string;
					message: string;
					content: string[];
				}) => {
					return {
						userId: message?.user,
						isSelf: userId === message?.user,
						time: new Date(message?.createdAt),
						text: message?.message,
						content: message?.content,
					};
				}
			);
			setMessages(messages);
			setActiveUsers(data?.data?.activeUsers);
		});

		newSocket.on('message:onnew', (data) => {
			console.log('New message received', data);
			const audio = new Audio(message);
			audio.play();
			if (data?.user !== userId) {
				const message: MessageType = {
					isSelf: false,
					time: new Date(),
					text: data?.message,
					userId: data?.user,
					content: data?.content,
				};
				setMessages((prevMessages) => [...prevMessages, message]);
			}
		});

		newSocket.on('room:active:users', (data) => {
			if (data) {
				setActiveUsers(data);
			}
		});

		newSocket.on('error', (error) => {
			console.log('Socket.IO Error:', error);
		});

		return () => {
			newSocket.off('room:welcome');
			newSocket.off('message:onnew');
			newSocket.off('room:active:users');
			newSocket.disconnect();
		};
	}, [token]);

	return {
		socket,
		messages,
		users,
		activeUsers,
		sendMessage,
		addMessages,
	};
};
