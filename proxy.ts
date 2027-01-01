import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
	const nonce = btoa(crypto.randomUUID());
	const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;
	const dev = process.env.NODE_ENV === "development";
	const policy = [
		"default-src 'self'",
		"base-uri 'none'",
		"frame-ancestors 'none'",
		"object-src 'none'",
		"form-action 'self'",
		"img-src 'self' data: blob:",
		"style-src 'self' 'unsafe-inline'",
		`script-src 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
		`connect-src 'self' ${endpoint ? new URL(endpoint).origin : ""}${dev ? " ws: wss:" : ""}`,
	].join("; ");
	const headers = new Headers(request.headers);
	headers.set("Content-Security-Policy", policy);
	const response = NextResponse.next({ request: { headers } });
	response.headers.set("Content-Security-Policy", policy);
	response.headers.set("Cache-Control", "private, no-store");
	return response;
}
export const config = { matcher: ["/", "/about", "/access", "/connect"] };
