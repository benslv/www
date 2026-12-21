// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import netlify from "@astrojs/netlify";

import icon from "astro-icon";

import mdx from "@astrojs/mdx";

// https://astro.build/config
export default defineConfig({
	integrations: [icon(), mdx()],
	site: "https://bensilverman.co.uk",
	adapter: netlify(),
	prefetch: true,
	fonts: [
		{
			provider: fontProviders.npm(),
			name: "Allo",
			cssVariable: "--font-allo",
			options: {
				package: "allo-font",
			},
			weights: [400, 700],
			styles: ["normal", "oblique"],
			fallbacks: ["system-ui", "sans-serif"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "JetBrains Mono",
			cssVariable: "--jetbrains-mono",
			weights: ["400"],
			styles: ["normal"],
		},
	],
});
