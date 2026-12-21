import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

export const collections = {
	posts: defineCollection({
		loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
		schema: z.object({
			title: z.string(),
			date: z.date(),
			draft: z.boolean(),
			image: z.string().optional(),
		}),
	}),
	pages: defineCollection({
		loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/pages" }),
		schema: z.object({
			title: z.string().optional(),
			image: z.string().optional(),
		}),
	}),
};
