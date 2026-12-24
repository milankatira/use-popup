import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
  			brand: '#BF5645',
  			page: 'rgb(var(--lp-page) / <alpha-value>)',
  			surface: 'rgb(var(--lp-surface) / <alpha-value>)',
  			raised: 'rgb(var(--lp-raised) / <alpha-value>)',
  			rule: 'rgb(var(--lp-rule) / <alpha-value>)',
  			copy: 'rgb(var(--lp-copy) / <alpha-value>)',
  			quiet: 'rgb(var(--lp-quiet) / <alpha-value>)',
  			flame: 'rgb(var(--lp-flame) / <alpha-value>)',
  			background: 'rgb(var(--lp-page) / <alpha-value>)',
  			foreground: 'rgb(var(--lp-copy) / <alpha-value>)',
  			border: 'rgb(var(--lp-rule) / <alpha-value>)',
  			input: 'rgb(var(--lp-field) / <alpha-value>)',
  			ring: 'rgb(var(--lp-flame) / <alpha-value>)',
  			card: {
  				DEFAULT: 'rgb(var(--lp-surface) / <alpha-value>)',
  				foreground: 'rgb(var(--lp-copy) / <alpha-value>)'
  			},
  			popover: {
  				DEFAULT: 'rgb(var(--lp-surface) / <alpha-value>)',
  				foreground: 'rgb(var(--lp-copy) / <alpha-value>)'
  			},
  			secondary: {
  				DEFAULT: 'rgb(var(--lp-raised) / <alpha-value>)',
  				foreground: 'rgb(var(--lp-copy) / <alpha-value>)'
  			},
  			muted: {
  				DEFAULT: 'rgb(var(--lp-raised) / <alpha-value>)',
  				foreground: 'rgb(var(--lp-quiet) / <alpha-value>)'
  			},
  			accent: {
  				DEFAULT: 'rgb(var(--lp-raised) / <alpha-value>)',
  				foreground: 'rgb(var(--lp-copy) / <alpha-value>)'
  			},
  			destructive: {
  				DEFAULT: 'rgb(var(--lp-danger) / <alpha-value>)',
  				foreground: 'rgb(var(--lp-on-danger) / <alpha-value>)'
  			},
  			primary: {
  				DEFAULT: '#BF5645',
  				foreground: '#FFFFFF'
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
} satisfies Config;
