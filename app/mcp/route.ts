import { z } from "zod";
import { args } from "../../lib/calendar-import";
import { scope } from "../../lib/connector";
import { boundedBody, publicDb, json } from "../../lib/connector-server";

export const GET = () =>
	new Response(null, { status: 405, headers: { Allow: "POST" } });
const tool = {
	name: "add_calendar_activities",
	title: "Añadir actividades a LifeOS",
	description:
		"Add 1–31 activities to the connected LifeOS calendar. Use exact local dates (YYYY-MM-DD) and optional 24-hour time (HH:mm), duration in minutes (default 30), and body for workout steps. Use one entry per day and activity. Confirm ambiguous dates with the user. Repeating the same kind, title, day and time is ignored. Cannot read or replace plans.",
	inputSchema: z.toJSONSchema(args, { target: "draft-7" }),
	annotations: {
		readOnlyHint: false,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: false,
	},
	securitySchemes: [{ type: "oauth2", scopes: [scope] }],
};
export async function POST(req: Request) {
	const origin = new URL(req.url).origin;
	if (req.headers.has("origin") && req.headers.get("origin") !== origin)
		return json({ error: "Origin denied" }, 403);
	const denied = () =>
		json({ error: "unauthorized" }, 401, {
			"WWW-Authenticate":
				'Bearer resource_metadata="' +
				origin +
				'/.well-known/oauth-protected-resource/mcp", scope="' +
				scope +
				'"',
		});
	const token = req.headers
		.get("authorization")
		?.match(/^Bearer ([0-9a-f-]{72})$/i)?.[1];
	if (!token) return denied();
	const db = publicDb();
	if (!db) return json({ error: "Unavailable" }, 503);
	let msg: unknown;
	try {
		msg = JSON.parse(await boundedBody(req));
	} catch {
		return json(
			{
				jsonrpc: "2.0",
				id: null,
				error: { code: -32700, message: "Parse error" },
			},
			400,
		);
	}
	const envelope = z
		.object({
			jsonrpc: z.literal("2.0"),
			id: z.union([z.string(), z.number()]).optional(),
			method: z.string(),
			params: z
				.object({
					protocolVersion: z.string().optional(),
					name: z.string().optional(),
					arguments: z.unknown().optional(),
				})
				.optional(),
		})
		.safeParse(msg);
	if (!envelope.success)
		return json(
			{
				jsonrpc: "2.0",
				id: null,
				error: { code: -32600, message: "Invalid request" },
			},
			400,
		);
	const { id, method, params } = envelope.data;
	const reply = (result: unknown) => json({ jsonrpc: "2.0", id, result });
	const fail = (code: number, message: string) =>
		json({ jsonrpc: "2.0", id, error: { code, message } });
	const auth = await db.rpc("calendar_append", {
		credential: token,
		batch: null,
	});
	if (auth.error) return json({ error: "Unavailable" }, 503);
	if (auth.data === null) return denied();
	if (id === undefined) return new Response(null, { status: 202 });
	if (typeof id !== "string" && typeof id !== "number")
		return fail(-32600, "Invalid id");
	if (method === "initialize")
		return reply({
			protocolVersion: ["2025-03-26", "2025-06-18", "2025-11-25"].includes(
				params?.protocolVersion ?? "",
			)
				? params?.protocolVersion
				: "2025-11-25",
			capabilities: { tools: {} },
			serverInfo: { name: "LifeOS", version: "1.0.0" },
		});
	if (method === "ping") return reply({});
	if (method === "tools/list") return reply({ tools: [tool] });
	if (method === "resources/list") return reply({ resources: [] });
	if (method === "prompts/list") return reply({ prompts: [] });
	if (method !== "tools/call") return fail(-32601, "Method not found");
	if (params?.name !== tool.name) return fail(-32602, "Unknown tool");
	const parsed = args.safeParse(params.arguments);
	if (!parsed.success)
		return fail(-32602, "Invalid activities. Check dates, times and lengths.");
	const batch = parsed.data.activities;
	const { data, error } = await db.rpc("calendar_append", {
		credential: token,
		batch,
	});
	if (error)
		return reply({
			isError: true,
			content: [
				{
					type: "text",
					text: "Unable to confirm the batch. Check the calendar before retrying.",
				},
			],
		});
	if (data === null) return denied();
	return reply({
		content: [
			{
				type: "text",
				text: JSON.stringify({ added: data, duplicates: batch.length - data }),
			},
		],
	});
}
