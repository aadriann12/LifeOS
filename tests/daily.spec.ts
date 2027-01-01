import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
	await page.clock.setFixedTime(new Date("2026-03-17T08:00:00Z"));
	await page.goto("/");
	await expect(page.locator(".hero")).toBeVisible();
});
test("responsive dashboard", async ({ page }) => {
	for (const width of [1440, 320, 375, 390, 430, 768, 1024, 1920]) {
		await page.setViewportSize({ width, height: 980 });
		await page.evaluate(() => document.fonts.ready);
		await page.screenshot({ path: "test-results/" + width + ".png" });
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBe(width);
	}
});
test("capture, plan, undo and persist", async ({ page }) => {
	await page.getByText("Añadir tarea", { exact: true }).click();
	await page
		.getByLabel("Título")
		.fill("Revisar informe hoy durante 15 minutos");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.reload();
	await page.getByText("Organizar mi día", { exact: true }).click();
	await expect(page.locator("dialog")).toContainText("Revisar informe");
	await page.getByText("Aplicar plan").click();
	await page.getByTitle("Deshacer").click();
	await page.keyboard.press("Control+k");
	await page.locator("dialog input").fill("informe");
	await expect(page.locator("dialog")).toContainText("Revisar informe");
});
test("modules, habit log, focus, backup and preferences", async ({ page }) => {
	const nav = page.locator("aside");
	for (const section of ["Objetivos", "Proyectos", "Notas"]) {
		await nav.getByText(section, { exact: true }).click();
		await page.locator("main").getByText("Crear", { exact: true }).click();
		await page.getByLabel("Título").fill("Test " + section);
		if (section === "Objetivos") await page.getByLabel("Meta").fill("5");
		await page.getByText("Guardar", { exact: true }).click();
		await expect(page.locator("main")).toContainText("Test " + section);
	}
	await nav.getByText("Inicio", { exact: true }).click();
	const habit = page.getByTitle("Meditar 2026-03-17");
	await habit.click();
	await expect(habit).toHaveAttribute("aria-pressed", "true");
	await page.getByText("Iniciar", { exact: true }).click();
	await page.clock.setFixedTime(new Date("2026-03-17T08:25:00Z"));
	await page.reload();
	await page.getByTitle("Registrar", { exact: true }).click();
	await nav.getByText("Estadísticas").click();
	await expect(page.locator("main")).toContainText("25 min");
	await nav.getByText("Configuración").click();
	const download = page.waitForEvent("download");
	await page.getByText("Exportar copia").click();
	expect((await download).suggestedFilename()).toBe("lifeos.json");
	await page.getByLabel("Idioma / Language").selectOption("1");
	await page.getByLabel(/^Tema/).selectOption("dark");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.reload();
	await expect(page.locator(".shell")).toHaveClass(/dark/);
	await nav.getByText("Home", { exact: true }).click();
	await page.screenshot({ path: "test-results/dark.png" });
});
test("mobile capture and trash restore", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 680 });
	await page.locator(".mobilebar .primary").click();
	await page.getByLabel("Título").fill("Registro de prueba");
	await page.getByText("Guardar", { exact: true }).click();
	await page.locator(".mobilebar").getByText("Tareas").click();
	await page.getByText("Registro de prueba").click();
	await page.getByTitle("Papelera").click();
	await expect(page.locator("main")).not.toContainText("Registro de prueba");
	await page.getByTitle("Deshacer").click();
	await expect(page.locator("main")).toContainText("Registro de prueba");
});
test("guided setup, week preview and template application", async ({
	page,
}) => {
	await page.locator("aside").getByText("Configuración").click();
	await page.getByText("Configuración guiada").click();
	await page.getByLabel("Nombre").fill("Sam");
	for (let j = 0; j < 3; j++)
		await page.getByText("Continuar", { exact: true }).click();
	await page.locator("dialog input").fill("Learn to paint");
	await page.getByText("Continuar", { exact: true }).click();
	await page.getByText("Finalizar").click();
	await expect(page.locator(".hero")).toContainText("Sam");
	await page.getByText("Organizar mi día").click();
	await page.getByLabel(/^Periodo/).selectOption("7");
	await page.getByText("Reorganizar lo que queda del día").click();
	await page.getByText("Aplicar plan").click();
	await page.locator("aside").getByText("Más módulos").click();
	await page.locator("main").getByText("Plantillas").click();
	await page.getByText("Añadir biblioteca").click();
	await page.getByText("Inicio del día", { exact: false }).first().click();
	await page.getByText("Crear una tarea por línea").click();
	await expect(page.locator("main")).toContainText("Mirar la agenda");
});
test("calendar views and single occurrence edit", async ({ page }) => {
	await page.locator("aside").getByText("Calendario").click();
	const view = page.getByLabel(/^Vista/);
	await view.selectOption("4");
	await expect(page.locator(".month button")).toHaveCount(31);
	await view.selectOption("5");
	await expect(page.locator(".month button")).toHaveCount(365);
	await view.selectOption("2");
	await page.getByText("Reunión de equipo").click();
	await page.getByLabel(/^Repetir/).selectOption("daily");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.getByText("Reunión de equipo")).toHaveCount(7);
	await page.getByText("Reunión de equipo").nth(1).click();
	await page.getByText("Solo este evento").click();
	await page.getByLabel("Título").fill("Reunión especial");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.getByText("Reunión de equipo")).toHaveCount(6);
	await expect(page.getByText("Reunión especial")).toHaveCount(1);
});
test("stale tab cannot overwrite another tab", async ({ page, context }) => {
	const other = await context.newPage();
	await other.goto("/");
	await expect(other.locator(".hero")).toBeVisible();
	await page.locator(".check").first().click();
	await expect(page.getByTitle("Deshacer")).toBeVisible();
	await other.locator(".check").first().click();
	await expect(other.locator("main").getByRole("alert")).toContainText(
		"Conflicto",
	);
});
test("account API rejects anonymous requests", async ({ request }) => {
	for (const method of ["GET", "HEAD", "PUT", "DELETE"]) {
		const r = await request.fetch("/api/data", { method });
		expect(r.status()).toBe(401);
	}
});
test("private access never opens the demo for a signed-out visitor", async ({
	page,
}) => {
	await page.goto("/access");
	const signIn = page.getByRole("heading", {
		name: "Tu día, en un solo lugar.",
	});
	const notConfigured = page
		.getByRole("alert")
		.filter({ hasText: "Configura Supabase" });
	await expect(signIn.or(notConfigured)).toBeVisible();
	await expect(page.locator(".hero")).toHaveCount(0);
});
test("backup rejection and recovery", async ({ page }) => {
	await page.locator("aside").getByText("Configuración").click();
	const file = page.locator("input[type=file]");
	await file.setInputFiles({
		name: "invalid.json",
		mimeType: "application/json",
		buffer: Buffer.from("{}"),
	});
	await expect(page.locator("dialog")).toContainText("Copia inválida");
	await file.setInputFiles({
		name: "valid.json",
		mimeType: "application/json",
		buffer: Buffer.from(
			JSON.stringify({
				version: 1,
				scope: "demo",
				prefs: { ready: true, name: "Sample" },
				items: [],
			}),
		),
	});
	await page.getByText("Reemplazar todos mis datos").click();
	await expect(page.locator(".hero")).toContainText("Sample");
	await page.getByTitle("Deshacer").click();
	await expect(page.locator(".hero")).toContainText("Alex");
});
test("last schedule can be reverted after reload", async ({ page }) => {
	await page.getByText("Organizar mi día").click();
	await page.getByText("Aplicar plan").click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.reload();
	await page.getByText("Organizar mi día").click();
	await page.getByText("Última planificación").click();
	await page.getByText("Restaurar horarios anteriores").click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.getByText("Organizar mi día").click();
	await expect(page.getByText("Aplicar plan")).toBeEnabled();
});
test("run a routine and inspect habit history", async ({ page }) => {
	const nav = page.locator("aside");
	await nav.getByText("Rutinas").click();
	await page.locator("main").getByText("Crear").click();
	await page.getByLabel("Título").fill("Study");
	await page.locator("textarea").fill("Open notes\nReview");
	await page.getByText("Guardar", { exact: true }).click();
	await page.getByText("Iniciar", { exact: true }).click();
	await page.getByText("Pausar").click();
	await page.getByText("Siguiente").click();
	await page.getByText("Finalizar").click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await nav.getByText("Hábitos").click();
	await page.locator("summary").first().click();
	await expect(page.locator(".heat").first().locator("button")).toHaveCount(
		365,
	);
});
test("offline demo reload, local edits and private fallback", async ({
	context,
	page,
}) => {
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
	});
	await page.reload();
	await expect(page.locator(".hero")).toBeVisible();
	await context.setOffline(true);
	await page.reload();
	await expect(page.locator(".hero")).toBeVisible();
	await page.getByText("Añadir tarea", { exact: true }).click();
	await page.getByLabel("Título").fill("Offline example");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.reload();
	await expect(page.locator("main")).toContainText("Offline example");
	await page.goto("/access");
	await expect(page.locator("body")).toContainText("Sin conexión");
});
test("main screens stay within mobile and desktop widths", async ({ page }) => {
	test.setTimeout(120000);
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	for (const width of [1440, 320]) {
		await page.setViewportSize({ width, height: 800 });
		if (width === 320) {
			await page.locator(".avatar").click();
			await page.getByLabel(/^Tema/).selectOption("dark");
			await page.getByText("Guardar", { exact: true }).click();
			await expect(page.locator("dialog")).toHaveCount(0);
		}
		for (const [j, label] of [
			"Inicio",
			"Hoy",
			"Bandeja de entrada",
			"Calendario",
			"Tareas",
			"Objetivos",
			"Proyectos",
			"Hábitos",
			"Rutinas",
			"Notas",
			"Enfoque",
			"Estadísticas",
			"Más módulos",
		].entries()) {
			if (width === 320)
				await page.locator(".mobilebar").getByText("Más").click();
			await page
				.locator(width === 320 ? "dialog nav" : "aside nav")
				.getByText(label, { exact: true })
				.click();
			await expect(page.locator("dialog")).toHaveCount(0);
			expect
				.soft(
					await page.evaluate(() => document.documentElement.scrollWidth),
					label,
				)
				.toBe(width);
			await page.screenshot({
				path: "test-results/screen-" + width + "-" + j + ".png",
			});
		}
	}
	expect(errors).toEqual([]);
});
test("editable task table, saved views and bulk undo", async ({ page }) => {
	await page.locator("aside").getByText("Tareas").click();
	await page.getByLabel("Vista", { exact: true }).selectOption("2");
	const first = page.locator(".editRow").first();
	await first.getByLabel("Título").fill("Revised");
	await first.getByTitle("Guardar fila").click();
	await expect(page.getByLabel("Seleccionar Revised")).toBeVisible();
	await page.getByLabel("Seleccionar Revised").check();
	await page.getByTitle("Eliminar selección").click();
	await expect(page.getByLabel("Seleccionar Revised")).toHaveCount(0);
	await page.getByTitle("Deshacer").click();
	await expect(page.getByLabel("Seleccionar Revised")).toBeVisible();
	await page.getByText("Vistas guardadas", { exact: false }).click();
	await page.getByLabel("Nombre de la vista").fill("Table");
	await page.getByText("Guardar vista").click();
	await expect(page.getByText("Table", { exact: true })).toBeVisible();
});
test("dashboard layouts persist independently", async ({ page }) => {
	await page.getByText("Personalizar panel").click();
	await page.getByText("Duplicar", { exact: true }).click();
	await page.getByLabel("Hábitos", { exact: true }).selectOption("hidden");
	await page.getByLabel("Objetivos", { exact: true }).selectOption("wide");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.reload();
	await expect(page.locator("main")).toContainText("Leer 24 libros");
	await expect(page.locator("main")).not.toContainText("Beber agua");
	await page.getByText("Personalizar panel").click();
	await page.getByLabel(/^Distribución activa/).selectOption("1");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.locator("main")).toContainText("Beber agua");
});
test("mobile shortcut survives reload", async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 815 });
	await page.locator(".avatar").click();
	await page.getByText("Accesos del móvil").click();
	await page.getByLabel(/^Acceso 2/).selectOption("note");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.reload();
	await page.locator(".mobilebar").getByText("Notas").click();
	await expect(page.locator("main h1")).toHaveText("Notas");
});
test("preview mapped CSV, skip duplicates and import a Markdown note", async ({
	page,
}) => {
	await page.locator(".avatar").click();
	await page.getByText("Importar y exportar").click();
	const file = page.locator("dialog input[type=file]");
	await file.setInputFiles({
		name: "tasks.csv",
		mimeType: "text/csv",
		buffer: Buffer.from(
			"Activity,date\nRead,2026-03-17\nRead,2026-03-17\nInvalid,2026-13-31",
		),
	});
	await page.getByLabel(/^Título/).selectOption("0");
	await expect(page.locator("dialog")).toContainText("1 duplicados omitidos");
	await page.getByText("Importar registros válidos").click();
	await expect(page.locator("dialog")).toContainText(
		"Registros importados · 1",
	);
	await file.setInputFiles({
		name: "note.md",
		mimeType: "text/markdown",
		buffer: Buffer.from("# Field notes\n\nExample"),
	});
	await page.getByText("Importar registros válidos").click();
	await expect(page.locator("dialog")).toContainText(
		"Registros importados · 1",
	);
	await page.keyboard.press("Escape");
	await page.locator("aside").getByText("Notas").click();
	await expect(page.locator("main")).toContainText("Field notes");
});
test("autosave notes, render safe Markdown and create linked tasks", async ({
	page,
}) => {
	await page.locator("aside").getByText("Notas").click();
	await page.getByText("Lista de lectura", { exact: false }).first().click();
	const note = page.locator("dialog textarea");
	await note.fill(
		"## Agenda\n\n- [ ] Call\n\n![image](https://example.invalid/x)\n\n<script>alert(1)</script>",
	);
	await expect(page.getByText("Guardado", { exact: true })).toBeVisible();
	await expect(page.locator("dialog")).toContainText("Historial");
	await page.getByText("Vista previa", { exact: true }).click();
	await expect(page.locator(".paper h2").last()).toHaveText("Agenda");
	await expect(page.locator(".paper img,.paper script")).toHaveCount(0);
	await page.locator(".tools").getByText("Editar").click();
	await note.fill("Call tomorrow");
	await note.selectText();
	await page.getByText("Crear tarea con la selección").click();
	await expect(page.locator("dialog")).toHaveCount(0);
	await page.locator("aside").getByText("Tareas").click();
	await expect(page.locator("main")).toContainText("Call tomorrow");
});
test("focus persists task association and interruption counts", async ({
	page,
}) => {
	await page.locator("aside").getByText("Enfoque").click();
	const link = page.getByLabel(/^Vincular sesión/);
	await link.selectOption({ index: 1 });
	await page.getByText("Iniciar", { exact: true }).click();
	await page.getByText("Interrupción", { exact: false }).click();
	await page.clock.setFixedTime(new Date("2026-03-17T08:09:00Z"));
	await page.reload();
	await page.getByTitle("Registrar", { exact: true }).click();
	await expect(page.getByTitle("Deshacer")).toBeVisible();
	await page.locator("aside").getByText("Enfoque").click();
	await expect(page.locator("main")).toContainText("Interrupciones · 1");
	await page.locator("aside").getByText("Tareas").click();
	await expect(page.locator("main")).toContainText("Tiempo registrado · 9 min");
});

test("private page uses fresh nonces and forbids framing", async ({
	request,
}) => {
	const nonces = new Set<string>();
	for (const route of ["/access", "/access", "/about"]) {
		const res = await request.get(route);
		const csp = res.headers()["content-security-policy"];
		expect(csp).toContain("frame-ancestors 'none'");
		expect(csp).toContain("form-action 'self'");
		expect(res.headers()["cache-control"]).toContain("no-store");
		const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
		expect(nonce).toBeTruthy();
		expect(await res.text()).toContain(`nonce="${nonce}"`);
		nonces.add(String(nonce));
	}
	expect(nonces.size).toBe(3);
});

test("mobile quick capture preserves an explicit day and opens details on demand", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 568 });
	const nav = page.locator(".mobilebar");
	const sheet = page.getByRole("dialog");
	await nav.locator(".primary").click();
	await expect(sheet.locator("#editorDetails")).toBeHidden();
	await sheet.getByRole("button", { name: "Mañana" }).click();
	await sheet.getByLabel("Título").fill("Revisar propuestas a las 16:00");
	await expect(sheet.getByRole("button", { name: "Mañana" })).toHaveAttribute(
		"aria-pressed",
		"true",
	);
	await sheet.getByRole("button", { name: "Detalles" }).click();
	await expect(sheet.getByLabel("Fecha", { exact: true })).toHaveValue(
		"2026-03-18",
	);
	await expect(sheet.getByLabel("Hora", { exact: true })).toHaveValue("16:00");
	const save = sheet.getByRole("button", { name: "Guardar" });
	await expect(save).toBeInViewport({ ratio: 1 });
	await save.click();
	await expect(sheet).toHaveCount(0);
	await page.reload();
	await nav.getByText("Calendario").click();
	await expect(page.locator(".dayStrip button")).toHaveCount(7);
	await page.locator(".dayStrip button").nth(2).click();
	await expect(page.locator("main")).toContainText("Revisar propuestas");
	await nav.locator(".primary").click();
	await expect(sheet.getByLabel("Tipo", { exact: true })).toHaveValue("event");
	await expect(sheet.getByLabel("Fecha", { exact: true })).toHaveValue(
		"2026-03-18",
	);
	expect(await sheet.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
});

test("mobile welcome and demo are reachable in both themes", async ({
	page,
}) => {
	await page.goto("/about");
	for (const colorScheme of ["light", "dark"] as const) {
		await page.emulateMedia({ colorScheme });
		for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
			await page.setViewportSize({ width, height: 720 });
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth),
			).toBe(width);
		}
	}
	await page.setViewportSize({ width: 390, height: 844 });
	await page.getByRole("link", { name: "Probar sin cuenta" }).click();
	await expect(page.locator(".hero")).toBeVisible();
});

test("weekly training and Today share the same dated checklist on mobile", async ({
	page,
}) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await page.getByText("Ver mi día", { exact: true }).click();
	await expect(page.locator(".dailyPlan")).toContainText("Circuito de fuerza");
	await page
		.getByRole("button", { name: "Completar Entrenamiento", exact: true })
		.click();
	await expect(page.locator(".kind-workout .activityCheck")).toHaveAttribute(
		"aria-pressed",
		"true",
	);
	await page.reload();
	await page.locator(".mobilebar").getByText("Calendario").click();
	await page.getByRole("button", { name: "Semana", exact: true }).click();
	await page
		.getByRole("button", { name: "Entrenamientos", exact: true })
		.click();
	await expect(page.locator(".dailyPlan")).toHaveCount(7);
	await expect(page.locator(".activity:not(.kind-workout)")).toHaveCount(0);
	await expect(
		page.getByRole("button", { name: "Completar Entrenamiento", exact: true }),
	).toHaveAttribute("aria-pressed", "true");
	await page.locator(".dayStrip button").nth(2).click();
	await page.locator(".planActions .text").click();
	await expect(page.getByLabel("Tipo", { exact: true })).toHaveValue("workout");
	await expect(page.getByLabel("Fecha", { exact: true })).toHaveValue(
		"2026-03-18",
	);
	await page.getByLabel("Título").fill("Entreno de prueba");
	await page.getByText("Guardar", { exact: true }).click();
	await expect(page.locator(".dailyPlan")).toContainText("Entreno de prueba");
	for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
		await page.setViewportSize({ width, height: 800 });
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBe(width);
	}
});

test("MCP advertises OAuth and restricts callback registration", async ({
	request,
}) => {
	const response = await request.post("/mcp", {
		data: { jsonrpc: "2.0", method: "initialize", id: 1 },
	});
	expect(response.status()).toBe(401);
	expect(response.headers()["www-authenticate"]).toContain(
		"oauth-protected-resource/mcp",
	);
	const metadata = await (
		await request.get("/.well-known/oauth-protected-resource/mcp")
	).json();
	expect(metadata.scopes_supported).toEqual(["calendar.write"]);
	const server = await (
		await request.get("/.well-known/oauth-authorization-server")
	).json();
	expect(server.code_challenge_methods_supported).toEqual(["S256"]);
	for (const [uri, status] of [
		["https://chatgpt.com/connector_platform_oauth_redirect", 201],
		["https://example.invalid", 400],
	] as const) {
		expect(
			(
				await request.post("/oauth/register", {
					data: { redirect_uris: [uri] },
				})
			).status(),
		).toBe(status);
	}
});

test("mobile paste previews activities and skips duplicates before saving", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 680 });
	await page.locator(".mobilebar").getByText("Calendario").click();
	await page.getByText("ChatGPT", { exact: true }).click();
	const input = page.locator("dialog textarea");
	await input.fill('{"activities":[{"kind":"journal"}]}');
	await page.getByText("Revisar plan").click();
	await expect(page.locator("dialog [role=status]")).toBeVisible();
	const entry = {
		kind: "workout",
		date: "2026-03-17",
		title: "Paseo de prueba",
		duration: 40,
	};
	await input.fill(JSON.stringify({ activities: [entry, entry] }));
	await page.getByText("Revisar plan").click();
	await expect(page.locator("dialog")).toContainText("1 nueva · 1 duplicada");
	await expect(page.locator("main")).not.toContainText(entry.title);
	await page.getByText("Añadir al calendario").click();
	await expect(page.locator("main").getByText(entry.title)).toHaveCount(1);
});
