import { apiSlice } from './apiSlice';

interface QueryParams {
	type?: 'ASSET' | 'PORTFOLIO';
	extension?: string;
	mimeType?: string;
}

export const uploadApiSlice = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		upload: builder.query({
			query: ({ type, extension, mimeType }: QueryParams) => ({
				url: `/general/file/presignedurl?type=${type}&extension=${extension}&mimeType=${mimeType}`,
				method: 'GET',
			}),
		}),
	}),
});

export const { useUploadQuery } = uploadApiSlice;
