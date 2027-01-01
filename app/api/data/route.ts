import { validCloudSettings } from "../../../lib/auth-transport.mjs";
import { createClient } from "@supabase/supabase-js";
import { schema } from "../../../lib/model";
export async function GET(req: Request) {
	const fail = (status: number) => Response.json({ status }, { status });
	const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
		key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
	const authorization = req.headers.get("authorization");
	if (!url || !key || !authorization?.startsWith("Bearer ")) return fail(401);
	if (!validCloudSettings(url, key)) return fail(503);
	const db = createClient(url, key, {
		// Match the SDK key exactly so getUser replaces the header instead of appending a second value.
		global: { headers: { Authorization: authorization } },
		auth: { persistSession: false, autoRefreshToken: false },
	});
	const {
		data: { user },
	} = await db.auth.getUser(authorization.slice(7));
	if (
		!user ||
		!(
			user.app_metadata.provider === "google" ||
			(user.app_metadata.provider === "email" && user.email_confirmed_at)
		)
	)
		return fail(401);
	if (req.method === "GET" || req.method === "HEAD") {
		const { data: active, error: sessionError } =
			await db.rpc("has_active_session");
		if (sessionError) return fail(500);
		if (!active) return fail(401);
		if (req.method === "HEAD") {
			const { data: profile, error } = await db
				.from("profiles")
				.select("revision")
				.maybeSingle();
			if (error) return fail(500);
			return new Response(null, {
				status: 204,
				headers: {
					"X-Workspace-Revision": String(profile?.revision ?? 0),
					"Cache-Control": "private, no-store",
				},
			});
		}
		const { data, error } = await db.rpc("workspace");
		return error
			? fail(500)
			: Response.json(data, {
					headers: { "Cache-Control": "private, no-store" },
				});
	}
	if (
		req.headers.get("content-type") !== "application/json" ||
		Number(req.headers.get("content-length")) > 4000000
	)
		return fail(413);
	const raw = await req.text();
	if (new TextEncoder().encode(raw).length > 4000000) return fail(413);
	let body: Record<string, unknown>;
	try {
		body = JSON.parse(raw);
		if (!body || typeof body !== "object" || Array.isArray(body))
			return fail(400);
	} catch {
		return fail(400);
	}
	if (req.method === "DELETE") {
		if (body?.confirmation !== "DELETE") return fail(400);
		const { data, error } = await db.rpc("erase_account", {
			confirmation: "DELETE",
		});
		return error
			? fail(500)
			: data
				? Response.json({ deleted: true })
				: fail(403);
	}
	const parsed = schema.safeParse(body);
	if (!parsed.success || !Number.isSafeInteger(body.revision)) return fail(422);
	const { data, error } = await db.rpc("save_workspace", {
		expected: body.revision,
		data: parsed.data,
	});
	return error
		? fail(
				error.code === "P0429"
					? 429
					: error.code === "42501"
						? 401
						: error.code === "22001"
							? 413
							: 500,
			)
		: data === null
			? fail(409)
			: Response.json(data);
}
export const PUT = GET;

export const DELETE = GET;

export const HEAD = GET;
