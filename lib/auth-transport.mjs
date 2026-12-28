// Shared by Next's build configuration, the browser and the workspace route.
// Never interpolate environment values in errors. Build logs may be public.
/** @param {string | undefined} endpoint @param {string | undefined} key */
export function validCloudSettings(endpoint, key) {
	if (!endpoint || !key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))
		return false;
	try {
		const url = new URL(endpoint);
		return (
			url.protocol === "https:" &&
			(endpoint === url.origin || endpoint === url.origin + "/")
		);
	} catch {
		return false;
	}
}

/** @param {Pick<URL, "protocol" | "hostname">} location @param {boolean} development */
export function allowsAccountPage(location, development) {
	return (
		location.protocol === "https:" ||
		(development &&
			location.protocol === "http:" &&
			["localhost", "127.0.0.1", "[::1]"].includes(location.hostname))
	);
}
