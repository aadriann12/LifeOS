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
					{
						key: "Content-Security-Policy",
						value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
					},
					{ key: "Referrer-Policy", value: "same-origin" },
				],
			},
		];
	},
};
