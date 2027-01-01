import { callbackFor, validResource } from "../../../lib/connector";
import { json, publicDb, boundedBody } from "../../../lib/connector-server";
export async function POST(req: Request) {
	const invalid = () => json({ error: "invalid_grant" }, 400);
	try {
		const p = new URLSearchParams(await boundedBody(req, 16000));
		const grant = p.get("grant_type"),
			refreshing = grant === "refresh_token";
		const callback = callbackFor(p.get("client_id") || "");
		if (
			!callback ||
			!validResource(p, new URL(req.url).origin) ||
			(!refreshing &&
				(grant !== "authorization_code" || callback !== p.get("redirect_uri")))
		)
			return invalid();
		const credential = p.get(refreshing ? "refresh_token" : "code");
		if (!credential || credential.length !== 72) return invalid();
		const db = publicDb();
		if (!db) return json({ error: "temporarily_unavailable" }, 503);
		const { data, error } = await db.rpc("calendar_exchange", {
			credential,
			verifier: p.get("code_verifier"),
			callback_uri: callback,
			refreshing,
		});
		if (error) return json({ error: "temporarily_unavailable" }, 503);
		return data ? json(data) : invalid();
	} catch {
		return invalid();
	}
}
