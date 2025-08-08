import { apiSlice } from './apiSlice';

interface ApiResponse<T> {
	statusCode: string;
	message: string;
	data: T;
}

export interface User {
	_id: string;
	name: string;
	email: string;
	profilePicUrl?: string;
	role: {
		code: string;
	};
}

export interface ChatRoom {
	_id: string;
	roomId: string;
	users: User[];
	createdAt: string;
	updatedAt: string;
}

export interface Message {
	_id: string;
	roomId: string;
	user: User;
	message: string;
	content: string[];
	createdAt: string;
	updatedAt: string;
}

export const chatApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getMessages: builder.query<
			Message[],
			{ roomId: string; page: number; limit: number }
		>({
			query: (args) => ({
				url: `/message?page=${args.page}&limit=${args.limit}&roomId=${args.roomId}`,
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<Message[]>) => response.data,
		}),
		getHrUsers: builder.query<User[], void>({
			query: () => ({
				url: '/chat/hr-users',
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<User[]>) => response.data,
		}),
		createOrGetChatRoom: builder.mutation<ChatRoom, { participantId: string }>({
			query: (body) => ({
				url: '/chat/room',
				method: 'POST',
				body,
			}),
			transformResponse: (response: ApiResponse<ChatRoom>) => response.data,
		}),
		getChatRooms: builder.query<ChatRoom[], void>({
			query: () => ({
				url: '/chat/rooms',
				method: 'GET',
			}),
			transformResponse: (response: ApiResponse<ChatRoom[]>) => response.data,
		}),
	}),
});

export const {
	useGetMessagesQuery,
	useGetHrUsersQuery,
	useCreateOrGetChatRoomMutation,
	useGetChatRoomsQuery,
} = chatApiSlice;
