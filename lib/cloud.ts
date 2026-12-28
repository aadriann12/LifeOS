import { allowsAccountPage, validCloudSettings } from "./auth-transport.mjs";
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
	key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const blockedTransport = Boolean(
	(url || key) &&
		(!validCloudSettings(url, key) ||
			(typeof window !== "undefined" &&
				!allowsAccountPage(
					window.location,
					process.env.NODE_ENV === "development",
				))),
);
export const cloud =
	url && key && !blockedTransport
		? createClient(url, key, { auth: { flowType: "pkce" } })
		: null;

// Subscribe during initialization so recovery survives the asynchronous PKCE exchange.
export let recovering = false;
if (typeof window !== "undefined" && cloud) {
	cloud.auth.onAuthStateChange((event) => {
		if (event === "PASSWORD_RECOVERY") recovering = true;
		if (event === "SIGNED_OUT") recovering = false;
	});
}
