import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
    darkMode: "class",
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			// Custom color scheme for header
  			header: {
  				bg: 'hsl(var(--header-bg))',
  				foreground: 'hsl(var(--header-foreground))',
  				button: 'hsl(var(--header-button))',
  				'button-hover': 'hsl(var(--header-button-hover))',
  				'button-foreground': 'hsl(var(--header-button-foreground))'
  			},
  			// Custom color scheme for body
  			body: {
  				bg: 'hsl(var(--body-bg))',
  				foreground: 'hsl(var(--body-foreground))',
  				card: 'hsl(var(--body-card))',
  				'card-foreground': 'hsl(var(--body-card-foreground))',
  				border: 'hsl(var(--body-border))'
  			},
  			// Custom color scheme for detail page
  			detail: {
  				bg: 'hsl(var(--detail-bg))',
  				foreground: 'hsl(var(--detail-foreground))',
  				card: 'hsl(var(--detail-card))',
  				'card-foreground': 'hsl(var(--detail-card-foreground))',
  				border: 'hsl(var(--detail-border))',
  				accent: 'hsl(var(--detail-accent))',
  				'accent-foreground': 'hsl(var(--detail-accent-foreground))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [tailwindcssAnimate],
};
export default config;
