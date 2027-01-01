import { createClient } from "@supabase/supabase-js";
import { validCloudSettings } from "./auth-transport.mjs";
import { scope } from "./connector";
export function publicDb() {
	const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
		key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
	if (!url || !key || !validCloudSettings(url, key)) return null;
	return createClient(url, key, {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			detectSessionInUrl: false,
		},
	});
}
export function json(
	data: unknown,
	status = 200,
	extra: Record<string, string> = {},
) {
	return Response.json(data, {
		status,
		headers: { "Cache-Control": "no-store", ...extra },
	});
}
export function resource(req: Request) {
	const origin = new URL(req.url).origin;
	return json({
		resource: origin + "/mcp",
		authorization_servers: [origin],
		scopes_supported: [scope],
		bearer_methods_supported: ["header"],
		resource_name: "LifeOS Calendar",
	});
}
export async function boundedBody(req: Request, limit = 120000) {
	const reader = req.body?.getReader();
	if (!reader) throw Error();
	const decoder = new TextDecoder();
	let result = "",
		bytes = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) return result + decoder.decode();
		bytes += value.length;
		if (bytes > limit) {
			await reader.cancel();
			throw Error();
		}
		result += decoder.decode(value, { stream: true });
	}
}
