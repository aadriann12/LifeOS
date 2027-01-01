export const scope = "calendar.write";
const base = "https://chatgpt.com/connector";
export function clientFor(uri: string) {
	if (uri === base + "_platform_oauth_redirect") return "lifeos-chatgpt";
	const match =
		/^https:\/\/chatgpt\.com\/connector\/oauth\/([A-Za-z0-9_-]{1,160})$/.exec(
			uri,
		);
	return match ? "lifeos-callback-" + match[1] : null;
}
export function callbackFor(id: string) {
	const uri =
		id === "lifeos-chatgpt"
			? base + "_platform_oauth_redirect"
			: base + "/oauth/" + id.slice("lifeos-callback-".length);
	return clientFor(uri) === id ? uri : null;
}
export function validResource(params: URLSearchParams, origin: string) {
	return (
		(!params.has("resource") ||
			params.getAll("resource").every((v) => v === origin + "/mcp")) &&
		(!params.has("scope") ||
			params
				.get("scope")
				?.split(" ")
				.every((s) => [scope, "offline_access"].includes(s)))
	);
}
export function authorization(url: URL) {
	const p = url.searchParams;
	const callback = p.get("redirect_uri") || "";
	const challenge = p.get("code_challenge") || "";
	const state = p.get("state");
	if (
		url.protocol !== "https:" ||
		!clientFor(callback) ||
		clientFor(callback) !== p.get("client_id") ||
		!validResource(p, url.origin) ||
		p.get("response_type") !== "code" ||
		p.get("code_challenge_method") !== "S256" ||
		!/^[a-zA-Z0-9_-]{43}$/.test(challenge) ||
		!state ||
		state.length > 2048
	)
		return null;
	return { callback, challenge, state };
}
