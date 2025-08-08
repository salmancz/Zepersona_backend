import React, { useState, useEffect, useRef } from 'react';
import {
	useGetHrUsersQuery,
	useCreateOrGetChatRoomMutation,
	useGetMessagesQuery,
	User,
	ChatRoom,
	Message,
} from '../api/chatApiSlice';
import socketService, {
	SocketMessage,
	RoomWelcome,
} from '../services/socketService';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { IoSend } from 'react-icons/io5';
import { FiSearch } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';

const ChatPage = () => {
	const [selectedUser, setSelectedUser] = useState<User | null>(null);
	const [currentRoom, setCurrentRoom] = useState<ChatRoom | null>(null);
	const [messages, setMessages] = useState<Message[]>([]);
	const [newMessage, setNewMessage] = useState('');
	const [socketConnected, setSocketConnected] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [showChat, setShowChat] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const { token } = useSelector((state: RootState) => state.auth);
	const currentUser = useSelector((state: RootState) => state.auth.user);

	const {
		data: hrUsers,
		isLoading: loadingUsers,
		error: hrUsersError,
	} = useGetHrUsersQuery();
	const [createOrGetRoom] = useCreateOrGetChatRoomMutation();

	const { data: roomMessages, refetch: refetchMessages } = useGetMessagesQuery(
		{ roomId: currentRoom?.roomId || '', page: 1, limit: 50 },
		{ skip: !currentRoom?.roomId },
	);

	useEffect(() => {
		return () => {
			socketService.disconnect();
			setSocketConnected(false);
		};
	}, [token]);

	useEffect(() => {
		const handleRoomWelcome = (data: RoomWelcome) => {
			setMessages(data.data.recentMessages);
		};

		const handleNewMessage = (message: SocketMessage) => {
			setMessages((prev) => [
				...prev,
				{
					_id: `temp-${Date.now()}`,
					roomId: currentRoom?.roomId || '',
					user: hrUsers?.find((u) => u._id === message.user) || ({} as User),
					message: message.message,
					content: message.content,
					createdAt: message.createdAt,
					updatedAt: message.createdAt,
				},
			]);
		};

		const handleMessageSent = (message: Message) => {
			setMessages((prev) => [...prev, message]);
		};

		const handleMessageError = (error: { message: string }) => {
			console.error('Message send error:', error);
		};

		// Always set up event listeners, regardless of connection status
		// This ensures they're ready when the socket connects and events start flowing
		socketService.onRoomWelcome(handleRoomWelcome);
		socketService.onNewMessage(handleNewMessage);
		socketService.onMessageSent(handleMessageSent);
		socketService.onMessageError(handleMessageError);

		return () => {
			socketService.offRoomWelcome();
			socketService.offNewMessage();
			socketService.offMessageSent();
			socketService.offMessageError();
		};
	}, [currentRoom, hrUsers]); // Removed socketConnected dependency

	// Update messages when room messages are fetched
	useEffect(() => {
		if (roomMessages && roomMessages.length > 0) {
			// Only update if we don't already have messages, or if API has more recent data
			setMessages((prevMessages) => {
				if (prevMessages.length === 0) {
					return roomMessages;
				}
				// If we have some messages already (possibly from socket),
				// prefer the API data as it's the source of truth
				return roomMessages;
			});
		}
	}, [roomMessages]);

	// Scroll to bottom when messages change
	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	const handleUserSelect = async (user: User) => {
		try {
			setSelectedUser(user);
			setShowChat(true); // Show chat view on mobile

			const response = await createOrGetRoom({
				participantId: user._id,
			}).unwrap();
			setCurrentRoom(response);

			// Ensure socket is connected before joining room
			if (!socketConnected && token) {
				try {
					await socketService.connect(token);
					setSocketConnected(true);

					// Give socket a moment to stabilize before joining room
					await new Promise((resolve) => setTimeout(resolve, 100));
				} catch (socketError) {
					// Still try to get messages via API even if socket fails
					refetchMessages();
					return;
				}
			}

			if (socketService.getConnectionStatus()) {
				socketService.joinRoom(response.roomId);
			} else {
				refetchMessages();
			}
		} catch (error) {
			console.error('Error creating/getting room:', error);
		}
	};

	const handleBackToUsers = () => {
		setShowChat(false);
		setSelectedUser(null);
		setCurrentRoom(null);
		setMessages([]);
	};

	const handleSendMessage = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!newMessage.trim() || !currentRoom) {
			return;
		}

		// Ensure socket is connected before sending
		if (!socketService.getConnectionStatus() && token) {
			try {
				await socketService.connect(token);
				setSocketConnected(true);
			} catch (error) {
				return;
			}
		}

		if (socketService.getConnectionStatus()) {
			socketService.sendMessage(currentRoom.roomId, newMessage.trim());
			setNewMessage('');
		}
	};

	const formatTime = (dateString: string) => {
		return new Date(dateString).toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit',
		});
	};

	// Filter users based on search term
	const filteredUsers =
		searchTerm.trim().length > 0
			? hrUsers?.filter(
					(user) => user.name?.toLowerCase().includes(searchTerm.toLowerCase()),
					// eslint-disable-next-line no-mixed-spaces-and-tabs
			  ) || []
			: hrUsers || [];

	return (
		<div className='flex flex-col h-screen bg-gray-50'>
			{/* Header */}
			<div className='bg-white shadow-sm border-b border-gray-200'>
				<div className='flex items-center justify-between px-3 sm:px-4 lg:px-8 py-3 sm:py-4'>
					{/* Left side - Search bar */}
					<div className='relative flex-1 max-w-xs sm:max-w-sm'>
						<FiSearch className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
						<input
							type='text'
							placeholder='Search users...'
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className='pl-10 pr-4 py-2 bg-[#0000001A] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent w-full text-sm sm:text-base'
						/>
					</div>

					{/* Right side - User info */}
					{currentUser && (
						<div className='flex items-center space-x-2 sm:space-x-3 ml-4'>
							<span className='text-xs sm:text-sm font-medium text-gray-700 hidden sm:block'>
								{currentUser.name}
							</span>
							<img
								src={currentUser.profilePicUrl || 'https://placehold.co/80'}
								alt='User avatar'
								className='w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover'
							/>
						</div>
					)}
				</div>
			</div>

			{/* Main Content */}
			<div className='flex flex-1 overflow-hidden'>
				{/* Desktop: Side-by-side layout */}
				<div className='hidden lg:flex w-full'>
					{/* Users List Sidebar */}
					<div className='w-1/3 bg-[#F7F7F7] flex flex-col'>
						<div className='flex-1 overflow-y-auto'>
							{loadingUsers ? (
								<div className='p-4 text-center text-gray-500 text-sm sm:text-base'>
									Loading users...
								</div>
							) : hrUsersError ? (
								<div className='p-4 text-center text-red-500 text-sm sm:text-base'>
									Error loading users. Please try again.
								</div>
							) : !hrUsers ||
							  !Array.isArray(hrUsers) ||
							  hrUsers.length === 0 ? (
								<div className='p-4 text-center text-gray-500 text-sm sm:text-base'>
									No HR users available
								</div>
							) : filteredUsers.length === 0 ? (
								<div className='p-4 text-center text-gray-500 text-sm sm:text-base'>
									No users found matching "{searchTerm}"
								</div>
							) : (
								<div className=''>
									{filteredUsers.map((user) => (
										<button
											key={user._id}
											onClick={() => handleUserSelect(user)}
											className={`w-full text-left p-3 sm:p-4 hover:bg-primary-yellow transition-colors ${
												selectedUser?._id === user._id
													? 'bg-primary-yellow'
													: 'bg-[#F4CC661A]'
											}`}
										>
											<div className='flex items-center space-x-2 sm:space-x-3'>
												<div className='w-10 h-10 sm:w-14 sm:h-14 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0'>
													{user.profilePicUrl ? (
														<img
															src={user.profilePicUrl}
															alt={user.name}
															className='w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover'
														/>
													) : (
														<span className='text-gray-600 font-medium text-sm sm:text-base'>
															{user.name?.charAt(0)?.toUpperCase() || 'U'}
														</span>
													)}
												</div>
												<div className='flex-1 min-w-0'>
													<p className='text-xs sm:text-sm font-medium text-gray-900 truncate'>
														{user.name || 'Unknown User'}
													</p>
												</div>
											</div>
										</button>
									))}
								</div>
							)}
						</div>
					</div>

					{/* Chat Window */}
					<div className='flex-1 flex flex-col bg-[#F7F7F7]'>
						{selectedUser && currentRoom ? (
							<>
								{/* Chat Header */}
								<div className='p-3 sm:p-4 bg-[#F7F7F7] border-b border-gray-200'>
									<div className='flex items-center space-x-2 sm:space-x-3'>
										<div className='w-10 h-10 sm:w-12 sm:h-12 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0'>
											{selectedUser.profilePicUrl ? (
												<img
													src={selectedUser.profilePicUrl}
													alt={selectedUser.name}
													className='w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover'
												/>
											) : (
												<span className='text-gray-600 text-xs sm:text-sm font-medium'>
													{selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
												</span>
											)}
										</div>
										<div className='flex-1 min-w-0'>
											<h3 className='font-medium text-gray-900 text-sm sm:text-base truncate'>
												{selectedUser.name}
											</h3>
										</div>
									</div>
								</div>

								{/* Messages */}
								<div className='flex-1 bg-[#F7F7F7] overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4'>
									{messages.length === 0 ? (
										<div className='text-center text-gray-500 mt-8'>
											<p className='text-sm sm:text-base'>
												No messages yet. Start a conversation!
											</p>
										</div>
									) : (
										messages.map((message, index) => {
											const isCurrentUser =
												message.user._id === currentUser?._id;

											return (
												<div
													key={message._id || index}
													className={`flex mt-3 sm:mt-4 ${
														isCurrentUser ? 'justify-end' : 'justify-start'
													}`}
												>
													<div
														className={`w-8 h-8 sm:w-10 sm:h-10 bg-gray-300 rounded-full flex items-center justify-center mt-auto flex-shrink-0 ${
															isCurrentUser
																? 'order-2 ml-2 sm:ml-3'
																: 'mr-2 sm:mr-3'
														}`}
													>
														{message.user.profilePicUrl ? (
															<img
																src={message.user.profilePicUrl}
																alt={message.user.name}
																className='w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover'
															/>
														) : (
															<span className='text-gray-600 text-xs font-medium'>
																{message.user.name?.charAt(0)?.toUpperCase() ||
																	'U'}
															</span>
														)}
													</div>

													<div
														className={`max-w-[70%] sm:max-w-xs lg:max-w-md flex flex-col px-3 sm:px-4 py-2 rounded-lg border border-[#0000001A] text-gray-900 ${
															isCurrentUser ? 'bg-primary-yellow ' : 'bg-white'
														}`}
													>
														<p className='text-xs sm:text-sm break-words'>
															{message.message}
														</p>
														<p className='text-xs mt-1 text-gray-900'>
															{formatTime(message.createdAt)}
														</p>
													</div>
												</div>
											);
										})
									)}
									<div ref={messagesEndRef} />
								</div>

								{/* Message Input */}
								<div className='p-3 sm:p-4 border-t border-gray-200'>
									<form onSubmit={handleSendMessage} className='flex space-x-2'>
										<input
											type='text'
											value={newMessage}
											onChange={(e) => setNewMessage(e.target.value)}
											placeholder='Type a message...'
											className='flex-1 px-3 sm:px-4 py-2 bg-[#F7F7F7] focus:outline-none focus:border-transparent text-sm sm:text-base rounded-lg border border-gray-300'
											disabled={!socketConnected}
										/>
										<button
											type='submit'
											disabled={!newMessage.trim() || !socketConnected}
											className='px-3 sm:px-6 py-2 border rounded-lg focus:outline-none focus:ring-none disabled:opacity-50 disabled:cursor-not-allowed bg-primary-yellow hover:bg-yellow-600 transition-colors'
										>
											<IoSend className='w-4 h-4 sm:w-5 sm:h-5' />
										</button>
									</form>
								</div>
							</>
						) : (
							<div className='flex-1 flex items-center justify-center bg-gray-50'>
								<div className='text-center px-4'>
									<div className='w-12 h-12 sm:w-16 sm:h-16 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center'>
										<svg
											className='w-6 h-6 sm:w-8 sm:h-8 text-gray-400'
											fill='none'
											stroke='currentColor'
											viewBox='0 0 24 24'
										>
											<path
												strokeLinecap='round'
												strokeLinejoin='round'
												strokeWidth={2}
												d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'
											/>
										</svg>
									</div>
									<h3 className='text-base sm:text-lg font-medium text-gray-900 mb-2'>
										Welcome to HR Chat
									</h3>
									<p className='text-gray-500 text-sm sm:text-base'>
										Select a contact to start messaging
									</p>
								</div>
							</div>
						)}
					</div>
				</div>

				{/* Mobile: View-based layout */}
				<div className='lg:hidden w-full'>
					{/* User List View */}
					{!showChat && (
						<div className='bg-[#F7F7F7] h-full flex flex-col'>
							<div className='flex-1 overflow-y-auto'>
								{loadingUsers ? (
									<div className='p-4 text-center text-gray-500 text-sm'>
										Loading users...
									</div>
								) : hrUsersError ? (
									<div className='p-4 text-center text-red-500 text-sm'>
										Error loading users. Please try again.
									</div>
								) : !hrUsers ||
								  !Array.isArray(hrUsers) ||
								  hrUsers.length === 0 ? (
									<div className='p-4 text-center text-gray-500 text-sm'>
										No HR users available
									</div>
								) : filteredUsers.length === 0 ? (
									<div className='p-4 text-center text-gray-500 text-sm'>
										No users found matching "{searchTerm}"
									</div>
								) : (
									<div className=''>
										{filteredUsers.map((user) => (
											<button
												key={user._id}
												onClick={() => handleUserSelect(user)}
												className='w-full text-left p-4 hover:bg-primary-yellow transition-colors bg-[#F4CC661A]'
											>
												<div className='flex items-center space-x-3'>
													<div className='w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0'>
														{user.profilePicUrl ? (
															<img
																src={user.profilePicUrl}
																alt={user.name}
																className='w-12 h-12 rounded-full object-cover'
															/>
														) : (
															<span className='text-gray-600 font-medium text-base'>
																{user.name?.charAt(0)?.toUpperCase() || 'U'}
															</span>
														)}
													</div>
													<div className='flex-1 min-w-0'>
														<p className='text-sm font-medium text-gray-900 truncate'>
															{user.name || 'Unknown User'}
														</p>
													</div>
												</div>
											</button>
										))}
									</div>
								)}
							</div>
						</div>
					)}

					{/* Chat View */}
					{showChat && selectedUser && currentRoom && (
						<div className='flex flex-col h-full bg-[#F7F7F7]'>
							{/* Chat Header */}
							<div className='p-4 bg-[#F7F7F7] border-b border-gray-200'>
								<div className='flex items-center space-x-3'>
									<button
										onClick={handleBackToUsers}
										className='p-2 rounded-lg hover:bg-gray-100 transition-colors'
									>
										<IoArrowBack className='w-5 h-5' />
									</button>

									<div className='w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0'>
										{selectedUser.profilePicUrl ? (
											<img
												src={selectedUser.profilePicUrl}
												alt={selectedUser.name}
												className='w-12 h-12 rounded-full object-cover'
											/>
										) : (
											<span className='text-gray-600 text-sm font-medium'>
												{selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
											</span>
										)}
									</div>
									<div className='flex-1 min-w-0'>
										<h3 className='font-medium text-gray-900 text-base truncate'>
											{selectedUser.name}
										</h3>
									</div>
								</div>
							</div>

							{/* Messages */}
							<div className='flex-1 bg-[#F7F7F7] overflow-y-auto p-4 space-y-4'>
								{messages.length === 0 ? (
									<div className='text-center text-gray-500 mt-8'>
										<p className='text-sm'>
											No messages yet. Start a conversation!
										</p>
									</div>
								) : (
									messages.map((message, index) => {
										const isCurrentUser = message.user._id === currentUser?._id;

										return (
											<div
												key={message._id || index}
												className={`flex mt-4 ${
													isCurrentUser ? 'justify-end' : 'justify-start'
												}`}
											>
												<div
													className={`w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center mt-auto flex-shrink-0 ${
														isCurrentUser ? 'order-2 ml-3' : 'mr-3'
													}`}
												>
													{message.user.profilePicUrl ? (
														<img
															src={message.user.profilePicUrl}
															alt={message.user.name}
															className='w-10 h-10 rounded-full object-cover'
														/>
													) : (
														<span className='text-gray-600 text-xs font-medium'>
															{message.user.name?.charAt(0)?.toUpperCase() ||
																'U'}
														</span>
													)}
												</div>

												<div
													className={`max-w-[70%] flex flex-col px-4 py-2 rounded-lg border border-[#0000001A] text-gray-900 ${
														isCurrentUser ? 'bg-primary-yellow ' : 'bg-white'
													}`}
												>
													<p className='text-sm break-words'>
														{message.message}
													</p>
													<p className='text-xs mt-1 text-gray-900'>
														{formatTime(message.createdAt)}
													</p>
												</div>
											</div>
										);
									})
								)}
								<div ref={messagesEndRef} />
							</div>

							{/* Message Input */}
							<div className='p-4 border-t border-gray-200'>
								<form onSubmit={handleSendMessage} className='flex space-x-2'>
									<input
										type='text'
										value={newMessage}
										onChange={(e) => setNewMessage(e.target.value)}
										placeholder='Type a message...'
										className='flex-1 px-4 py-2 bg-[#F7F7F7] focus:outline-none focus:border-transparent text-sm rounded-lg border border-gray-300'
										disabled={!socketConnected}
									/>
									<button
										type='submit'
										disabled={!newMessage.trim() || !socketConnected}
										className='px-6 py-2 border rounded-lg focus:outline-none focus:ring-none disabled:opacity-50 disabled:cursor-not-allowed bg-primary-yellow hover:bg-yellow-600 transition-colors'
									>
										<IoSend className='w-5 h-5' />
									</button>
								</form>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default ChatPage;
