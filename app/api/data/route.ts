import { createClient } from "@supabase/supabase-js";
import { schema } from "../../../lib/model";
export async function GET(req: Request) {
	const fail = (status: number) => Response.json({ status }, { status });
	const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
		key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
	const authorization = req.headers.get("authorization");
	if (!url || !key || !authorization?.startsWith("Bearer ")) return fail(401);
	const db = createClient(url, key, {
		global: { headers: { authorization } },
		auth: { persistSession: false, autoRefreshToken: false },
	});
	const {
		data: { user },
	} = await db.auth.getUser(authorization.slice(7));
	if (!user || user.app_metadata.provider !== "google") return fail(401);
	if (req.method === "GET") {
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
	const body = await req.json().catch(() => null);
	const parsed = schema.safeParse(body);
	if (!parsed.success || !Number.isSafeInteger(body.revision)) return fail(422);
	const { data, error } = await db.rpc("save_workspace", {
		expected: body.revision,
		data: parsed.data,
	});
	return error ? fail(500) : data === null ? fail(409) : Response.json(data);
}
export const PUT = GET;
