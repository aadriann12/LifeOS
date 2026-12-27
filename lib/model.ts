import { defaultLayout, layout } from "./layouts";
import { z } from "zod";
import { format, addDays } from "date-fns";
import { TZDate } from "@date-fns/tz";
export const kinds = [
	"task",
	"event",
	"habit",
	"goal",
	"project",
	"note",
	"routine",
	"area",
	"journal",
	"study",
	"workout",
	"money",
	"session",
	"idea",
	"template",
] as const;
const day = z.union([z.iso.date(), z.literal("")]);
const time = z.union([z.iso.time({ precision: -1 }), z.literal("")]);
export const item = z.object({
	id: z.uuid(),
	kind: z.enum(kinds),
	title: z.string().trim().min(1).max(240),
	body: z.string().max(50000).default(""),
	date: day.default(""),
	due: day.default(""),
	until: day.default(""),
	excluded: z.array(z.iso.date()).default([]),
	time: time.default(""),
	duration: z.number().int().min(1).max(1440).default(30),
	interruptions: z.number().int().nonnegative().optional(),
	energy: z.number().int().min(1).max(3).default(1),
	place: z.string().max(80).default(""),
	priority: z.number().int().min(0).max(4).default(2),
	label: z.string().max(80).default(""),
	state: z
		.enum(["open", "doing", "done", "trash", "inbox", "paused"])
		.default("open"),
	logs: z.array(z.iso.date()).default([]),
	parent: z.string().default(""),
	depends: z.string().default(""),
	value: z.number().int().default(0),
	target: z.number().int().default(0),
	repeat: z
		.enum(["none", "daily", "weekly", "monthly", "last"])
		.default("none"),
	versions: z
		.array(
			z.object({
				title: z.string().max(240),
				body: z.string().max(50000),
				date: day,
				time,
				state: z.string(),
				value: z.number().int(),
				at: z.number().int(),
			}),
		)
		.max(12)
		.optional(),
	created: z.number().default(Date.now),
});
export type Item = z.infer<typeof item>;
export function make(
	kind: Item["kind"],
	title: string,
	props: Partial<Item> = {},
) {
	return item.parse({ id: crypto.randomUUID(), kind, title, ...props });
}
export const mobileOptions = [
	"home",
	"today",
	"calendar",
	"task",
	"habit",
	"goal",
	"note",
	"focus",
	"routine",
	"project",
	"study",
	"money",
	"journal",
	"workout",
	"stats",
] as const;
export const settings = z.object({
	shortcuts: z
		.array(z.enum(mobileOptions))
		.length(3)
		.refine((xs) => new Set(xs).size === 3)
		.default(["home", "calendar", "task"]),
	layouts: z.array(layout).min(1).max(12).default([defaultLayout]),
	name: z.string().max(80).default(""),
	en: z.boolean().default(false),
	zone: z
		.string()
		.refine((v) => {
			try {
				new Intl.DateTimeFormat("en", { timeZone: v });
				return true;
			} catch {
				return false;
			}
		})
		.default("UTC"),
	theme: z.enum(["light", "dark", "auto", "contrast"]).default("light"),
	accent: z
		.string()
		.regex(/^#[0-9a-f]{6}$/i)
		.default("#6055e9"),
	views: z
		.array(
			z.object({
				name: z.string().trim().min(1).max(70),
				mode: z.number().int().min(0).max(4),
				filter: z.number().int().min(0).max(7),
				query: z.string().max(512),
			}),
		)
		.default([]),
	lastPlan: z
		.array(
			z.object({
				id: z.uuid(),
				date: day,
				time,
				afterDate: day,
				afterTime: time,
			}),
		)
		.default([]),
	days: z.array(z.number().int().min(0).max(6)).default([0, 1, 2, 3, 4, 5, 6]),
	interests: z.array(z.number().int().min(0).max(9)).default([]),
	compact: z.boolean().default(false),
	start: time.default("08:00"),
	end: time.default("20:00"),
	margin: z.number().min(5).max(80).default(15),
	hidden: z.array(z.string()).default([]),
	simple: z.boolean().default(false),
	ready: z.boolean().default(false),
});
export const schema = z
	.object({ prefs: settings, items: z.array(item).max(25000) })
	.superRefine(({ items }, ctx) => {
		const map = new Map(items.map((i) => [i.id, i.depends])),
			seen = new Set<string>();
		if (map.size !== items.length)
			ctx.addIssue({ code: "custom", message: "Duplicate ID" });
		for (const i of items) {
			let id: string | undefined = i.id;
			const path = new Set<string>();
			while (id && !seen.has(id)) {
				if (path.has(id)) {
					ctx.addIssue({ code: "custom", message: "Cycle" });
					return;
				}
				path.add(id);
				id = map.get(id);
			}
			for (const key of path) seen.add(key);
		}
	});
export type Data = z.infer<typeof schema>;
export const localDay = (zone: string) =>
	format(new TZDate(Date.now(), zone), "yyyy-MM-dd");
export const shift = (day: string, n: number) =>
	format(addDays(new Date(day + "T12:00"), n), "yyyy-MM-dd");
export const minutes = (time: string) =>
	Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const clock = (n: number) =>
	[Math.floor(n / 60) % 24, n % 60]
		.map((v) => String(v).padStart(2, "0"))
		.join(":");
export const pending = (i: Item) => i.state === "open" || i.state === "doing";
export function occurs(i: Item, d: string) {
	if (
		!i.date ||
		d < i.date ||
		(i.until && d > i.until) ||
		i.excluded.includes(d)
	)
		return false;
	const delta = (Date.parse(d) - Date.parse(i.date)) / 86400000;
	return (
		!delta ||
		i.repeat === "daily" ||
		(i.repeat === "weekly" && delta % 7 === 0) ||
		(i.repeat === "monthly" && d.slice(-2) === i.date.slice(-2)) ||
		(i.repeat === "last" && shift(d, 1).endsWith("-01"))
	);
}
export const elapsed = (start: number, spent: number, now: number) =>
	spent + (start ? Math.max(0, now - start) : 0);
