import { clientFor, scope } from "../../../lib/connector";
import { json, boundedBody } from "../../../lib/connector-server";
export async function POST(req: Request) {
	try {
		const input = JSON.parse(await boundedBody(req, 16000));
		const uris = input.redirect_uris;
		if (
			Array.isArray(uris) &&
			uris.length === 1 &&
			typeof uris[0] === "string"
		) {
			const id = clientFor(uris[0]);
			if (id)
				return json(
					{
						client_id: id,
						client_name: "ChatGPT",
						redirect_uris: uris,
						token_endpoint_auth_method: "none",
						scope,
						grant_types: ["authorization_code", "refresh_token"],
						response_types: ["code"],
					},
					201,
				);
		}
	} catch {}
	return json({ error: "invalid_redirect_uri" }, 400);
}
