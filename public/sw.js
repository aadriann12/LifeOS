const version = "lifeos-public-v2";
const assets = ["/icon.svg", "/icon.png", "/lake.webp", "/offline.html"];
self.addEventListener("install", (event) =>
	event.waitUntil(
		(async () => {
			const cache = await caches.open(version);
			await cache.addAll(assets);
			const page = await fetch("/", { credentials: "omit" });
			if (!page.ok || page.redirected) return;
			const html = await page.clone().text();
			const urls = new Set(
				[...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map(
					(m) => m[1],
				),
			);
			await cache.addAll([...urls]);
			await cache.put("/", page);
		})(),
	),
);
self.addEventListener("activate", (event) =>
	event.waitUntil(
		(async () => {
			for (const key of await caches.keys())
				if (
					key === "lifeos-static-v1" ||
					(key.startsWith("lifeos-public-") && key !== version)
				)
					await caches.delete(key);
			await self.clients.claim();
		})(),
	),
);
self.addEventListener("fetch", (event) => {
	const req = event.request,
		url = new URL(req.url);
	if (url.origin !== location.origin || req.method !== "GET") return;
	if (req.mode === "navigate") {
		event.respondWith(
			(async () => {
				const cache = await caches.open(version);
				try {
					const r = await fetch(req);
					if (url.pathname === "/" && !url.search && r.ok && !r.redirected)
						await cache.put("/", r.clone());
					return r;
				} catch {
					return (
						(url.pathname === "/" && (await cache.match("/"))) ||
						(await cache.match("/offline.html"))
					);
				}
			})(),
		);
	} else if (
		assets.includes(url.pathname) ||
		url.pathname.startsWith("/_next/static/")
	) {
		event.respondWith(
			(async () => {
				const cache = await caches.open(version);
				const hit = await cache.match(req);
				if (hit) return hit;
				const r = await fetch(req);
				if (r.ok && !r.redirected) await cache.put(req, r.clone());
				return r;
			})(),
		);
	}
});
