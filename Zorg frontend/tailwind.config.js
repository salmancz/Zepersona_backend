/** @type {import('tailwindcss').Config} */
export default {
	content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
	theme: {
		extend: {
			colors: {
				'primary-yellow': '#F4CC66',
				'primary-coral': '#F7F7F7',
				'neutral-black': '#000000',
				'neutral-light': '#EBEBEB',
			},
			fontFamily: {
				sans: ['DM Sans', 'sans-serif'],
			},
			fontSize: {
				heading: '34px',
				subheading: '24px',
				paragraph: '16px',
			},
			borderRadius: {
				card: '10px',
			},
		},
	},
	plugins: [],
};
