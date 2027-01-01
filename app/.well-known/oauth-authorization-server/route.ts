import { json } from "../../../lib/connector-server";
import { scope } from "../../../lib/connector";
export function GET(req: Request) {
	const issuer = new URL(req.url).origin;
	return json({
		issuer,
		authorization_endpoint: issuer + "/connect",
		token_endpoint: issuer + "/oauth/token",
		registration_endpoint: issuer + "/oauth/register",
		scopes_supported: [scope, "offline_access"],
		response_types_supported: ["code"],
		grant_types_supported: ["authorization_code", "refresh_token"],
		code_challenge_methods_supported: ["S256"],
		token_endpoint_auth_methods_supported: ["none"],
	});
}
