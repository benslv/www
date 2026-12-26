import { defineAction } from "astro:actions";
import { getNowPlaying } from "./nowPlaying";

export const server = {
	getNowPlaying: defineAction({
		handler: getNowPlaying,
	}),
};
