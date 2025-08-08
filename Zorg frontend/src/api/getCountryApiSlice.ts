import { apiSlice } from "./apiSlice";

export const getCountryApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCountries: builder.query({
      query: () => ({
        url: `/general/countries`,
        method: "GET",
      }),
    }),
    getCitites: builder.query({
      query: (cityId) => ({
        url: `/general/cities/bycountry/${cityId}`,
        method: "GET",
      }),
    }),
  }),
});

export const { useGetCountriesQuery, useGetCititesQuery } = getCountryApiSlice;
