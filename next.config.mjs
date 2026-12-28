import { validCloudSettings } from "./lib/auth-transport.mjs";

const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if ((endpoint || key) && !validCloudSettings(endpoint, key)) {
 throw new Error("LifeOS requires an HTTPS Supabase origin and a publishable key. Leave both unset for the local demo.");
}

export default {
	experimental: { useTypeScriptCli: false },
	devIndicators: false,
	poweredByHeader: false,
	async headers() {
		return [
			{
				source: "/:path*",
				headers: [
					{ key: "X-Content-Type-Options", value: "nosniff" },
					{ key: "X-Frame-Options", value: "DENY" },
					{ key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
					{ key: "Referrer-Policy", value: "no-referrer" },
				],
			},
			{
				source: "/api/:path*",
				headers: [{ key: "Cache-Control", value: "private, no-store" }],
			},
		];
	},
};
