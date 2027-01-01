import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import {
	make,
	settings,
	schema,
	occurs,
	shift,
	elapsed,
	type Item,
} from "../lib/model";
import { plan, score } from "../lib/planner";
import { parse } from "../lib/capture";
const date = "2026-03-17";
const prefs = settings.parse({ start: "09:00", end: "11:00" });
const task = (props: Partial<Item> = {}) =>
	make("task", "Read", { date, ...props });
test("date-only recurrence skips missing days", () => {
	expect(shift("2024-02-28", 1)).toBe("2024-02-29");
	const i = task({ date: "2024-01-31", repeat: "monthly" });
	expect(occurs(i, "2024-02-29")).toBe(false);
	expect(occurs(i, "2024-03-31")).toBe(true);
});
test("dependency cycle and duplicate IDs rejected", () => {
	const a = task(),
		b = task({ depends: a.id });
	for (const items of [
		[a, a],
		[{ ...a, depends: b.id }, b],
	])
		expect(schema.safeParse({ prefs, items }).success).toBe(false);
});
test("order by feasibility, protect busy intervals and buffer", () => {
	const a = task(),
		b = task({ priority: 4, depends: a.id }),
		c = task({ priority: 0, duration: 20 });
	const event = make("event", "Meeting", { date, time: "09:00", duration: 30 });
	const result = plan({ prefs, items: [b, a, c, event] }, date, 0);
	expect(result.blocks.map((i) => i.time)).toEqual(["09:30", "10:05"]);
	expect(result.missed).toEqual([c]);
	expect(score(b, date)).toBeGreaterThan(score(a, date));
});
test("midnight overflow, overdue and unavailable days", () => {
	const night = make("event", "Night", {
		date: shift(date, -1),
		time: "23:30",
		duration: 90,
	});
	const result = plan(
		{
			prefs: { ...prefs, start: "00:00" },
			items: [night, task(), task({ due: "2025-02-01" })],
		},
		date,
		0,
	);
	expect(result.blocks[0].time).toBe("01:00");
	expect(result.missed).toHaveLength(1);
	expect(
		plan(
			{ prefs: { ...prefs, zone: "Europe/Madrid" }, items: [task()] },
			"2026-03-29",
			0,
		).blocks,
	).toHaveLength(0);
});
test("capture examples", () => {
	expect(parse("Comprar comida mañana a las 18:00", date)).toMatchObject({
		title: "Comprar comida",
		date: "2026-03-18",
		time: "18:00",
	});
	expect(
		parse("Estudiar inglés todos los lunes durante 30 minutos", date),
	).toMatchObject({ duration: 30, repeat: "weekly", date: "2026-03-23" });
	expect(
		parse("Entregar proyecto el viernes prioridad alta", date),
	).toMatchObject({ priority: 3, date: "2026-03-20" });
	expect(parse("Reunión el día 15 a las 10:30", date)).toMatchObject({
		date: "2026-04-15",
		time: "10:30",
	});
	expect(parse("Leer 20 minutos cada noche", date)).toMatchObject({
		duration: 20,
		repeat: "daily",
	});
	expect(parse("Pagar internet el último día de cada mes", date)).toMatchObject(
		{ date: "2026-03-31", repeat: "last" },
	);
});
test("elapsed survives sleep and pause", () => {
	expect(elapsed(100, 300, 5100)).toBe(5300);
	expect(elapsed(0, 300, 5100)).toBe(300);
});
test("large mixed snapshot validation", () => {
	const items = [
		...Array.from({ length: 10000 }, () => task()),
		...Array.from({ length: 1000 }, () => make("note", "Note")),
		...Array.from({ length: 365 }, (_, j) =>
			make("event", "Day", { date: shift(date, j) }),
		),
		make("habit", "Habit", {
			logs: Array.from({ length: 1460 }, (_, j) => shift(date, -j)),
		}),
	];
	expect(schema.parse({ prefs, items }).items).toHaveLength(11366);
	expect(
		schema.parse({ prefs, items: items.slice(0, 1000) }).items,
	).toHaveLength(1000);
});
test("Postgres owner policies, stale writes and cascade", async () => {
	const db = new PGlite();
	const a = crypto.randomUUID(),
		b = crypto.randomUUID(),
		secondSession = crypto.randomUUID();
	await db.exec(`create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
 insert into auth.users(id) values ('${a}'),('${b}');
 create table auth.sessions(id uuid primary key, user_id uuid references auth.users(id) on delete cascade,created_at timestamptz,not_after timestamptz);
 insert into auth.sessions(id,user_id,created_at) values ('${a}','${a}',now()),('${b}','${b}',now()-interval '1 hour'),('${secondSession}','${a}',now());
 create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('session_id',current_setting('request.session'),'app_metadata',jsonb_build_object('provider',current_setting('request.provider'))) $$;
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('request.uid')::uuid $$;
 grant usage on schema auth to authenticated;`);
	await db.exec(readFileSync("supabase/001.sql", "utf8"));
	await db.exec(readFileSync("supabase/002.sql", "utf8"));
	await db.exec(readFileSync("supabase/003.sql", "utf8"));
	await db.exec(
		readFileSync(
			"supabase/migrations/20261227224240_verified_email_accounts.sql",
			"utf8",
		),
	);
	await db.exec(
		readFileSync(
			"supabase/migrations/20261229000100_calendar_connector.sql",
			"utf8",
		),
	);
	const login = (id: string, session = id) =>
		db.exec(
			`set role authenticated; set request.provider='google';set request.uid='${id}';set request.session='${session}'`,
		);
	const cloudTask = task({ title: "Private task" });
	const write = async (expected: number, entry = cloudTask) =>
		(
			await db.query("select public.save_workspace($1,$2::jsonb) as rev", [
				expected,
				JSON.stringify({ prefs, items: [entry] }),
			])
		).rows[0];
	await login(a);
	expect(await write(0)).toEqual({ rev: 1 });
	const editedTask = { ...cloudTask, title: "Edited private task" };
	expect(await write(1, editedTask)).toEqual({ rev: 2 });
	await login(a, secondSession);
	expect((await db.query("select public.workspace() as data")).rows[0]).toEqual(
		{
			data: { revision: 2, prefs, items: [editedTask] },
		},
	);
	expect(await write(1)).toEqual({ rev: null });
	await login(b);
	expect((await db.query("select * from public.entries")).rows).toHaveLength(0);
	expect((await db.query("select public.workspace() as data")).rows[0]).toEqual(
		{ data: null },
	);
	await expect(db.exec("delete from public.entries")).rejects.toThrow();
	expect(await write(0)).toEqual({ rev: 1 });
	expect((await db.query("select owner from public.entries")).rows).toEqual([
		{ owner: b },
	]);
	const callback = "https://chatgpt.com/connector_platform_oauth_redirect";
	const verifier = "v".repeat(64);
	const challenge = Buffer.from(
		await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)),
	).toString("base64url");
	async function rpc<T>(sql: string, params: unknown[]) {
		return (
			await db.query<{ result: T }>(
				"select public." + sql + " as result",
				params,
			)
		).rows[0].result;
	}
	const code = await rpc<string>("calendar_consent($1,$2)", [
		challenge,
		callback,
	]);
	await db.exec("reset role; set role anon");
	await expect(
		db.exec("select * from lifeos_private.calendar_grants"),
	).rejects.toThrow();
	await expect(
		db.exec("select public.calendar_consent(null,null)"),
	).rejects.toThrow();
	const exchange = (secret: string, proof: string, refresh = false) =>
		rpc<{ access_token: string; refresh_token: string }>(
			"calendar_exchange($1,$2,$3,$4)",
			[secret, proof, callback, refresh],
		);
	expect(await exchange(code, "x".repeat(64))).toBeNull();
	const tokens = await exchange(code, verifier);
	expect(await exchange(code, verifier)).toBeNull();
	const batch = [
		{
			kind: "workout",
			title: "Mobility",
			date,
			time: "08:00",
			duration: 20,
			owner: a,
		},
	];
	const append = (token: string, rows: unknown) =>
		rpc("calendar_append($1,$2)", [token, JSON.stringify(rows)]);
	expect(await append("invalid", batch)).toBeNull();
	await expect(
		append(tokens.access_token, [...batch, { ...batch[0], kind: "journal" }]),
	).rejects.toThrow();
	expect(await append(tokens.access_token, batch)).toBe(1);
	expect(await append(tokens.access_token, batch)).toBe(0);
	const rotated = await exchange(tokens.refresh_token, "", true);
	expect(await exchange(tokens.refresh_token, "", true)).toBeNull();
	expect(await append(tokens.access_token, batch)).toBeNull();
	expect(await append(rotated.access_token, batch)).toBe(0);
	await login(a);
	expect(
		(await db.query("select * from public.entries where kind='workout'")).rows,
	).toHaveLength(0);
	await login(b);
	const connected = await rpc<{ revision: number; items: Item[] }>(
		"workspace()",
		[],
	);
	expect(connected.revision).toBe(2);
	expect(
		schema
			.parse(connected)
			.items.some((i) => i.kind === "workout" && i.title === "Mobility"),
	).toBe(true);
	expect(await write(1)).toEqual({ rev: null });
	await db.exec("select public.calendar_consent(null,null)");
	await db.exec("reset role; set role anon");
	expect(await append(rotated.access_token, batch)).toBeNull();
	await login(b);
	const erase = async () =>
		(await db.query("select public.erase_account('DELETE') as removed"))
			.rows[0];
	expect(await erase()).toEqual({ removed: false });
	await db.exec("reset role;update auth.sessions set created_at=now()");
	await login(b);
	expect(await erase()).toEqual({ removed: true });
	expect((await db.query("select * from public.entries")).rows).toHaveLength(0);
	await expect(write(0)).rejects.toThrow();
	await db.exec("reset role");
	expect((await db.query("select owner from public.entries")).rows).toEqual([
		{ owner: a },
	]);
	await login(a);
	await db.exec("set request.provider='email'");
	expect((await db.query("select * from public.entries")).rows).toHaveLength(0);
	await expect(write(2)).rejects.toThrow();
	await db.exec(
		"reset role; update auth.users set email='test@example.invalid',email_confirmed_at=now()",
	);
	await login(a);
	await db.exec("set request.provider='email'");
	expect(await write(2)).toEqual({ rev: 3 });
	expect((await db.query("select owner from public.entries")).rows).toEqual([
		{ owner: a },
	]);
	await db.exec("set request.provider='anonymous'");
	await expect(write(3)).rejects.toThrow();
	await db.exec("reset role;delete from auth.sessions");
	await login(a);
	expect((await db.query("select * from public.profiles")).rows).toHaveLength(
		0,
	);
	await expect(write(2)).rejects.toThrow();
	expect(await erase()).toEqual({ removed: false });
	await db.close();
}, 30000);
import { splitSeries } from "../lib/series";
test("single and following event edits preserve occurrence boundaries", () => {
	const source = make("event", "Class", {
		date,
		repeat: "weekly",
		time: "10:00",
	});
	const d = shift(date, 7);
	const single = splitSeries(source, d, "one");
	expect(single.original && occurs(single.original, d)).toBe(false);
	expect(single.original && occurs(single.original, shift(d, 7))).toBe(true);
	expect(single.draft.repeat).toBe("none");
	const future = splitSeries(source, d, "future");
	expect(future.original && occurs(future.original, date)).toBe(true);
	expect(future.original && occurs(future.original, d)).toBe(false);
	expect(occurs(future.draft, shift(d, 7))).toBe(true);
});
test("rest weekdays excluded and failed reflow leaves no partial changes", () => {
	expect(
		plan({ prefs: { ...prefs, days: [] }, items: [task()] }, date, 0).blocks,
	).toHaveLength(0);
	const fixed = task({ duration: 120, time: "09:00" });
	const proposal = plan({ prefs, items: [fixed, task()] }, date, 0, 1, true);
	expect(proposal.blocks).toHaveLength(0);
	expect(proposal.missed).toHaveLength(2);
});
import { commitPlan, reversePlan } from "../lib/planner";
test("plan undo survives serialization and refuses to replace newer manual times", () => {
	const data = { prefs, items: [task()] };
	const proposal = plan(data, date, 0);
	const saved = schema.parse(
		JSON.parse(JSON.stringify(commitPlan(data, proposal.blocks))),
	);
	expect(reversePlan(saved)).toEqual(data);
	saved.items[0].time = "14:15";
	expect(reversePlan(saved)).toBeNull();
});
test("energy filter, travel reserve and deadline weighting", () => {
	const event = make("event", "Commute", { date, time: "09:00", duration: 20 });
	const strenuous = task({ energy: 3, priority: 4 });
	const due = task({ priority: 1, due: date });
	const r = plan(
		{ prefs, items: [strenuous, due, event] },
		date,
		0,
		1,
		false,
		"deadline",
		5,
		15,
		2,
	);
	expect(r.blocks[0].time).toBe("09:35");
	expect(r.missed).toEqual([strenuous]);
	expect(score(due, date, "deadline")).toBeGreaterThan(
		score(strenuous, date, "deadline"),
	);
});
import { dailyMetrics, habitStats } from "../lib/metrics";
test("habit streak counts scheduled dates only, daily totals separate estimates", () => {
	const habit = make("habit", "Read", {
		date: shift(date, -14),
		repeat: "weekly",
		logs: [shift(date, -14), shift(date, -7)],
	});
	const result = habitStats(habit, date);
	expect([result.best, result.streak, result.total, result.done]).toEqual([
		2, 2, 3, 2,
	]);
	const stats = dailyMetrics(
		[
			task({ duration: 90 }),
			habit,
			make("session", "Reading", { date, duration: 25 }),
		],
		date,
	);
	expect(stats.minutes).toBe(25);
	expect(stats.logged).toHaveLength(0);
	expect(stats.habits).toHaveLength(1);
});
import {
	csvTable,
	csvItems,
	deduplicate,
	exportCSV,
	importICS,
	exportICS,
	markdown,
} from "../lib/transfer";
test("CSV mapping rejects invalid dates, quotes formulas and detects duplicate rows", () => {
	const table = csvTable(
		"Name,date\nRead,2026-03-17\nRead,2026-03-17\nOther,2026-02-31",
	);
	const results = deduplicate(
		[],
		csvItems(table.rows, { ...table.mapping, title: 0 }, "task"),
	);
	expect(results.errors).toEqual([4]);
	expect(results.items).toHaveLength(1);
	expect(results.duplicates).toBe(1);
	expect(exportCSV([task({ title: "=2+2" })])).toContain("'=2+2");
	expect(markdown("# My note\n\nHello", "note.md")).toMatchObject({
		title: "My note",
		body: "Hello",
	});
});
test("ICS handles local midnight, escaped content, exclusions and all-day dates", () => {
	const a = make("event", "Evening, reading", {
		date,
		time: "23:45",
		duration: 40,
		body: "two\nlines",
		repeat: "weekly",
		excluded: ["2026-03-24"],
	});
	const b = make("event", "Break", { date });
	const wire = exportICS([a, b], "Europe/Madrid");
	const parsed = importICS(wire, "Europe/Madrid");
	expect(parsed.errors).toEqual([]);
	expect(parsed.items[0]).toMatchObject({
		date,
		time: "23:45",
		duration: 40,
		body: a.body,
		title: a.title,
		repeat: a.repeat,
		excluded: a.excluded,
	});
	expect(parsed.items[1]).toMatchObject({ date, time: "" });
	expect(importICS(wire, "UTC").items[0].time).toBe("22:45");
});
import { revise } from "../lib/history";
test("note history retains bounded versions and drops history on conversion", () => {
	let note = make("note", "Memo");
	for (let j = 0; j < 20; j++)
		note = revise(note, { ...note, body: "Content " + j }, j);
	expect(note.versions).toHaveLength(12);
	expect(note.versions?.[0].body).toBe("Content 18");
	expect(revise(note, { ...note, kind: "task" }).versions).toBeUndefined();
});
import { timeTotals, overlaps } from "../lib/time";
test("nested time totals and overnight overlap", () => {
	const project = make("project", "Launch");
	const work = task({ parent: project.id });
	const a = make("session", "A", {
		parent: work.id,
		date,
		time: "23:55",
		duration: 30,
	});
	const b = make("session", "B", { date: shift(date, 1), time: "00:05" });
	expect(overlaps(a, b)).toBe(true);
	expect(overlaps(a, { ...b, time: "00:25" })).toBe(false);
	expect(timeTotals([project, work, a, b]).get(project.id)).toBe(30);
});

import { vi } from "vitest";
import { GET as loadWorkspace } from "../app/api/data/route";

test.each(["email", "google"])(
	"workspace authenticates %s with a single bearer value",
	async (provider) => {
		vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
		vi.stubEnv(
			"NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
			"sb_publishable_fixture",
		);
		const authorization = "Bearer synthetic";
		const calls: Array<[string, string | null]> = [];
		const snapshot = { revision: 1, items: [], prefs: {} };
		vi.stubGlobal(
			"fetch",
			async (input: RequestInfo | URL, init?: RequestInit) => {
				const request = new Request(input, init);
				const path = new URL(request.url).pathname;
				const header = request.headers.get("authorization");
				calls.push([path, header]);
				if (header !== authorization)
					return Response.json({ message: "Invalid session" }, { status: 401 });
				if (path === "/auth/v1/user")
					return Response.json({
						id: crypto.randomUUID(),
						app_metadata: { provider },
						email_confirmed_at: "2026-01-01T00:00:00Z",
					});
				if (path === "/rest/v1/rpc/has_active_session")
					return Response.json(true);
				return Response.json(snapshot);
			},
		);
		try {
			const response = await loadWorkspace(
				new Request("https://example.invalid/api/data", {
					headers: { authorization },
				}),
			);
			expect(calls).toEqual(
				[
					"/auth/v1/user",
					"/rest/v1/rpc/has_active_session",
					"/rest/v1/rpc/workspace",
				].map((path) => [path, authorization]),
			);
			expect(response.status).toBe(200);
			expect(await response.json()).toEqual(snapshot);
		} finally {
			vi.unstubAllGlobals();
			vi.unstubAllEnvs();
		}
	},
);

import {
	allowsAccountPage,
	validCloudSettings,
} from "../lib/auth-transport.mjs";
test("account pages require HTTPS except loopback in development", () => {
	expect(allowsAccountPage(new URL("https://example.invalid"), false)).toBe(
		true,
	);
	for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
		const local = new URL("http://" + host + ":3000");
		expect(allowsAccountPage(local, true)).toBe(true);
		expect(allowsAccountPage(local, false)).toBe(false);
	}
	expect(
		allowsAccountPage(new URL("http://localhost.example.invalid"), true),
	).toBe(false);
});

test("only HTTPS origins and modern publishable keys are allowed", () => {
	const origin = "https://example.invalid";
	const key = "sb_publishable_fixture";
	expect(validCloudSettings(origin, key)).toBe(true);
	expect(validCloudSettings(origin + "/", key)).toBe(true);
	for (const value of [
		undefined,
		"invalid",
		"http://example.invalid",
		"https://user@example.invalid",
		origin + "/path",
		origin + "?query",
		origin + "#fragment",
	]) {
		expect(validCloudSettings(value, key)).toBe(false);
	}
	for (const value of [
		undefined,
		"private",
		"sb_publishable_",
		"legacy.jwt.fixture",
	]) {
		expect(validCloudSettings(origin, value)).toBe(false);
	}
});

test("an insecure endpoint cannot receive the user's bearer token", async () => {
	const fetchSpy = vi.fn();
	vi.stubGlobal("fetch", fetchSpy);
	vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://example.invalid");
	vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture");
	try {
		const response = await loadWorkspace(
			new Request("https://example.invalid/api/data", {
				headers: { authorization: "Bearer synthetic" },
			}),
		);
		expect(response.status).toBe(503);
		expect(fetchSpy).not.toHaveBeenCalled();
	} finally {
		vi.unstubAllGlobals();
		vi.unstubAllEnvs();
	}
});
import { dayItems, toggleActivity, finished } from "../lib/agenda";
import { authorization, clientFor } from "../lib/connector";
test("recurring workouts are checked independently by local day", () => {
	const w = make("workout", "Mobility", { date, repeat: "weekly" });
	const next = shift(date, 7);
	const done = toggleActivity(w, date);
	expect(dayItems([done], next)).toHaveLength(1);
	expect(finished(done, date)).toBe(true);
	expect(finished(done, next)).toBe(false);
	expect(toggleActivity(done, date).logs).toEqual([]);
});
test("ChatGPT consent requires the registered callback, resource and S256", () => {
	const uri = "https://chatgpt.com/connector/oauth/abc-123";
	const url = new URL("https://example.invalid/connect");
	url.search = new URLSearchParams({
		client_id: clientFor(uri) || "",
		redirect_uri: uri,
		response_type: "code",
		code_challenge: "a".repeat(43),
		code_challenge_method: "S256",
		state: "state",
		resource: "https://example.invalid/mcp",
	}).toString();
	expect(authorization(url)?.callback).toBe(uri);
	for (const [key, value] of [
		["redirect_uri", uri + ".evil"],
		["resource", "https://other.invalid/mcp"],
		["code_challenge_method", "plain"],
		["state", ""],
	]) {
		const copy = new URL(url);
		copy.searchParams.set(key, value);
		expect(authorization(copy)).toBeNull();
	}
});

import { POST as mcp } from "../app/mcp/route";
test("MCP negotiates tools, validates fields and sends only bounded additions", async () => {
	vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
	vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture");
	const batches: unknown[] = [];
	vi.stubGlobal(
		"fetch",
		async (input: RequestInfo | URL, init?: RequestInit) => {
			const request = new Request(input, init);
			expect(new URL(request.url).pathname).toBe(
				"/rest/v1/rpc/calendar_append",
			);
			const { batch } = await request.json();
			if (batch) batches.push(batch);
			return Response.json(batch ? batch.length : 0);
		},
	);
	try {
		const call = async (method: string, params: unknown) =>
			(
				await mcp(
					new Request("https://example.invalid/mcp", {
						method: "POST",
						headers: { authorization: "Bearer " + "a".repeat(72) },
						body: JSON.stringify({ jsonrpc: "2.0", method, params, id: 1 }),
					}),
				)
			).json();
		expect(
			(await call("initialize", { protocolVersion: "2025-06-18" })).result
				.protocolVersion,
		).toBe("2025-06-18");
		const [tool] = (await call("tools/list", {})).result.tools;
		const send = (activities: unknown[]) =>
			call("tools/call", { name: tool.name, arguments: { activities } });
		const workout = {
			title: "Core",
			kind: "workout",
			date,
			time: "09:00",
			duration: 20,
		};
		expect((await send([{ ...workout, owner: "other" }])).error.code).toBe(
			-32602,
		);
		expect((await send([{ ...workout, date: "2026-02-31" }])).error.code).toBe(
			-32602,
		);
		expect((await send([workout])).result.content[0].text).toContain(
			'"added":1',
		);
		expect(batches).toEqual([[workout]]);
	} finally {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	}
});
