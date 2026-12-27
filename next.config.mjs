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
