import typography from '@tailwindcss/typography';

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
			fontFamily: {
				geist: ['Geist Mono', 'monospace'],
				afacad: ['Afacad', 'sans-serif']
			},
			extend: {
				colors: {
					'app': {
					'primary': '#D2D2D2',
					'secondary': 'red',
					'muted': '#6b7370',
					'bg': '#0c0f0e',
					'border': '#2a332e'
					},
					'card': {
					'bg': '#1a1f1c'
					},
					'accent': {
					'600': '#dc2626',
					'500': '#ef4444'
					}
				}
			},
			// colors: {
			// 	primary: {
			// 		50: '#f0fdf4',
			// 		100: '#dcfce7',
			// 		200: '#bbf7d0',
			// 		300: '#86efac',
			// 		400: '#4ade80',
			// 		500: '#22c55e',
			// 		600: '#16a34a',
			// 		700: '#15803d',
			// 		800: '#166534',
			// 		900: '#14532d',
			// 		950: '#052e16'
			// 	},
			// 	accent: {
			// 		50: '#fef2f2',
			// 		100: '#fee2e2',
			// 		200: '#fecaca',
			// 		300: '#fca5a5',
			// 		400: '#f87171',
			// 		500: '#ef4444',
			// 		600: '#dc2626',
			// 		700: '#b91c1c',
			// 		800: '#991b1b',
			// 		900: '#7f1d1d',
			// 		950: '#450a0a'
			// 	},
			// 	dark: {
			// 		50: '#f6f8fa',
			// 		100: '#eaeff3',
			// 		200: '#d0dce5',
			// 		300: '#a9bbc8',
			// 		400: '#7a96a6',
			// 		500: '#577989',
			// 		600: '#496273',
			// 		700: '#3d525e',
			// 		800: '#364650',
			// 		900: '#2f3c44',
			// 		950: '#1a2329'
			// 	},
			// 	surface: {
			// 		50: '#fafafa',
			// 		100: '#f4f4f5',
			// 		200: '#e4e4e7',
			// 		300: '#d4d4d8',
			// 		400: '#a1a1aa',
			// 		500: '#71717a',
			// 		600: '#52525b',
			// 		700: '#3f3f46',
			// 		800: '#27272a',
			// 		900: '#18181b',
			// 		950: '#0a0a0b'
			// 	}
			// },
			// backgroundColor: {
			// 	'app-bg': '#0c0f0e',
			// 	'card-bg': '#1a1f1c',
			// 	'card-expanded': '#151a17',
			// 	surface: '#1e2320'
			// },
			// textColor: {
			// 	'app-primary': '#D2D2D2',
			// 	'app-secondary': 'red',
			// 	'app-muted': '#6b7370'
			// },
			// borderColor: {
			// 	'app-border': '#2a332e'
			
			// }
	},
	plugins: [typography]
};
