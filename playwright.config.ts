import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
	testMatch: "**/*.spec.ts",
	workers: 1,
	use: {
		baseURL: "http://127.0.0.1:3100",
		launchOptions: {
			executablePath: existsSync("/usr/bin/chromium")
				? "/usr/bin/chromium"
				: undefined,
		},
	},
	webServer: {
		command: "npm run start -- -p 3100 -H 127.0.0.1",
		url: "http://127.0.0.1:3100",
		reuseExistingServer: true,
	},
});
