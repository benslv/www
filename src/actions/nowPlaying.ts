import { SpotifyApi, type AccessToken } from "@spotify/web-api-ts-sdk";
import { ActionError } from "astro:actions";

interface SpotifyRefreshResponse {
	access_token: string;
	token_type: string;
	expires_in: number;
	refresh_token?: string;
	scope?: string;
}

async function getRefreshedAccessToken(): Promise<AccessToken> {
	const clientId = import.meta.env.SPOTIFY_CLIENT_ID;
	const clientSecret = import.meta.env.SPOTIFY_CLIENT_SECRET;
	const refreshToken = import.meta.env.SPOTIFY_REFRESH_TOKEN;

	if (!clientId || !clientSecret || !refreshToken) {
		throw new Error(
			"Missing one of clientId, clientSecret, or refreshToken",
		);
	}

	const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
		"base64",
	);

	const res = await fetch("https://accounts.spotify.com/api/token", {
		method: "POST",
		headers: new Headers({
			Authorization: `Basic ${basicAuth}`,
			"Content-Type": "application/x-www-form-urlencoded",
		}),
		body: new URLSearchParams({
			grant_type: "refresh_token",
			refresh_token: refreshToken,
		}),
	});

	if (!res.ok) {
		const errorText = await res.text();

		throw new Error(
			`Spotify token refresh failed (${res.status}): ${errorText}`,
		);
	}

	const data = (await res.json()) as SpotifyRefreshResponse;

	return {
		access_token: data.access_token,
		token_type: data.token_type,
		expires_in: data.expires_in,
		refresh_token: data.refresh_token ?? refreshToken,
	};
}

export async function getNowPlaying() {
	try {
		const clientId = import.meta.env.SPOTIFY_CLIENT_ID;
		const token = await getRefreshedAccessToken();

		const spotify = SpotifyApi.withAccessToken(clientId, token);
		const currentlyPlaying =
			await spotify.player.getCurrentlyPlayingTrack();

		if (!currentlyPlaying || !currentlyPlaying.item) {
			return { isPlaying: false as const, item: null };
		}

		const item = currentlyPlaying.item;

		const isTrack = "artists" in item;

		return {
			isPlaying: true as const,
			item: {
				title: item.name,
				artist: isTrack ? item.artists.map((a) => a.name) : [],
				album: isTrack ? item.album : [],
				image: isTrack ? item.album.images.at(-1) : undefined,
			},
		};
	} catch (err) {
		console.error("Error fetching Spotify now playing:", err);

		throw new ActionError({
			code: "INTERNAL_SERVER_ERROR",
			message: "Failed to fetch current playback.",
		});
	}
}
