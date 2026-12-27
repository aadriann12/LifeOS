import Papa from "papaparse";
import ICAL from "ical.js";
import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { type Item, make, shift, clock, minutes } from "./model";

export const fields = [
	"title",
	"body",
	"label",
	"date",
	"time",
	"duration",
	"priority",
	"due",
	"value",
] as const;
export type Mapping = Partial<Record<(typeof fields)[number], number>>;
export type Batch = { items: Item[]; errors: number[] };
export function csvTable(text: string) {
	const parsed = Papa.parse<string[]>(text, {
		skipEmptyLines: "greedy",
		delimitersToGuess: [",", ";", "\t"],
	});
	if (
		parsed.errors.some((e) => e.code !== "UndetectableDelimiter") ||
		!parsed.data.length ||
		parsed.data.length > 10001 ||
		parsed.data[0].length > 60
	)
		throw Error("CSV");
	const [headers, ...rows] = parsed.data;
	const mapping: Mapping = {};
	for (const field of fields) {
		const index = headers.findIndex((x) => x.trim().toLowerCase() === field);
		if (index >= 0) mapping[field] = index;
	}
	return { headers, rows, mapping };
}
export function csvItems(
	rows: string[][],
	mapping: Mapping,
	kind: Item["kind"],
): Batch {
	const result: Batch = { items: [], errors: [] };
	rows.forEach((row, index) => {
		try {
			const props: Record<string, string | number> = {};
			for (const key of fields) {
				const col = mapping[key];
				if (col === undefined || col < 0 || !row[col]) continue;
				props[key] = ["duration", "priority", "value"].includes(key)
					? Number(row[col])
					: row[col];
			}
			const title = String(props.title ?? "");
			if ((kind === "event" || props.time) && !props.date) throw Error("date");
			if (kind === "money" && props.value === undefined) throw Error("value");
			result.items.push(make(kind, title, props));
		} catch {
			result.errors.push(index + 2);
		}
	});
	return result;
}
export function exportCSV(items: Item[]) {
	return Papa.unparse(
		{ fields: [...fields], data: items.map((i) => fields.map((k) => i[k])) },
		{ escapeFormulae: /^[\s]*[=+@-]|^[\t\r]/ },
	);
}
export function markdown(text: string, filename: string) {
	const match = /^#\s+([^\n]+)\r?\n/.exec(text);
	return make("note", match?.[1] || filename.replace(/\.md$/i, ""), {
		body: match ? text.slice(match[0].length).replace(/^\r?\n/, "") : text,
	});
}
export function deduplicate(existing: Item[], batch: Batch) {
	const signature = (i: Item) =>
		JSON.stringify([
			i.kind,
			i.title.trim().toLowerCase(),
			i.date,
			i.time,
			i.body,
			i.label,
			i.value,
		]);
	const seen = new Set(existing.map(signature));
	const items = batch.items.filter((i) => {
		const key = signature(i);
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
	return { ...batch, items, duplicates: batch.items.length - items.length };
}
function compact(s: string) {
	return s.replace(/[-:]/g, "");
}
const escapeICS = (s: string) =>
	s
		.replace(/\\/g, "\\\\")
		.replace(/\r\n|\n|\r/g, "\\n")
		.replace(/[,;]/g, "\\$&");
function fold(line: string) {
	let length = 0,
		value = "";
	const encoder = new TextEncoder();
	for (const c of line) {
		const bytes = encoder.encode(c).length;
		if (length + bytes > 75) {
			value += "\r\n ";
			length = 1;
		}
		value += c;
		length += bytes;
	}
	return value;
}
export function exportICS(items: Item[], zone: string) {
	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//LifeOS//Planner//EN",
		"CALSCALE:GREGORIAN",
	];
	const stamp = compact(new Date().toISOString().slice(0, 19)) + "Z";
	for (const i of items) {
		if (i.kind !== "event" || !i.date || i.state === "trash") continue;
		lines.push(
			"BEGIN:VEVENT",
			"UID:" + i.id + "@lifeos.invalid",
			"DTSTAMP:" + stamp,
			"SUMMARY:" + escapeICS(i.title),
			"DESCRIPTION:" + escapeICS(i.body),
		);
		const point = (d: string, time: string) =>
			time
				? ";TZID=" + zone + ":" + compact(d + "T" + time) + "00"
				: ";VALUE=DATE:" + compact(d);
		const end = minutes(i.time) + i.duration;
		lines.push(
			"DTSTART" + point(i.date, i.time),
			"DTEND" +
				point(
					shift(i.date, i.time ? Math.floor(end / 1440) : 1),
					i.time ? clock(end) : "",
				),
		);
		if (i.repeat !== "none") {
			const rule =
				i.repeat === "last" ? "MONTHLY;BYMONTHDAY=-1" : i.repeat.toUpperCase();
			let until = "";
			if (i.until) {
				const last = new TZDate(...dateParts(i.until, "23:59"), zone);
				until =
					";UNTIL=" +
					(i.time
						? compact(new Date(+last).toISOString().slice(0, 19)) + "Z"
						: compact(i.until));
			}
			lines.push("RRULE:FREQ=" + rule + until);
			for (const d of i.excluded) lines.push("EXDATE" + point(d, i.time));
		}
		lines.push("END:VEVENT");
	}
	return [...lines, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
function dateParts(
	day: string,
	time: string,
): [number, number, number, number, number] {
	const [y, m, d] = day.split("-").map(Number);
	const [h, min] = time.split(":").map(Number);
	return [y, m - 1, d, h, min];
}
export function importICS(text: string, zone: string): Batch {
	const calendar = new ICAL.Component(ICAL.parse(text));
	if (calendar.name !== "vcalendar") throw Error("Calendar");
	const result: Batch = { items: [], errors: [] };
	calendar.getAllSubcomponents("vevent").forEach((event, j) => {
		try {
			if (
				event.hasProperty("recurrence-id") ||
				event.hasProperty("rdate") ||
				event.hasProperty("duration")
			)
				throw Error("Unsupported event");
			function read(value: unknown, tz: unknown) {
				if (!(value instanceof ICAL.Time)) throw Error("Invalid date");
				const s = value.toString();
				const date = s.slice(0, 10);
				if (value.isDate) return { date, time: "", instant: Date.parse(date) };
				const source = s.endsWith("Z")
					? "UTC"
					: typeof tz === "string"
						? tz
						: zone;
				new Intl.DateTimeFormat("en", { timeZone: source });
				const local = new TZDate(...dateParts(date, s.slice(11, 16)), source);
				if (format(local, "yyyy-MM-dd HH:mm") !== date + " " + s.slice(11, 16))
					throw Error("Invalid clock time");
				const target = new TZDate(+local, zone);
				return {
					date: format(target, "yyyy-MM-dd"),
					time: format(target, "HH:mm"),
					instant: +local,
				};
			}
			const property = event.getFirstProperty("dtstart");
			if (!property) throw Error("Start");
			const start = read(
				property.getFirstValue(),
				property.getParameter("tzid"),
			);
			const endProperty = event.getFirstProperty("dtend");
			const end = endProperty
				? read(endProperty.getFirstValue(), endProperty.getParameter("tzid"))
				: null;
			if (end && !!end.time !== !!start.time) throw Error("Mixed dates");
			const duration = end
				? (end.instant - start.instant) / 60000
				: start.time
					? 30
					: 1440;
			if (!start.time && duration !== 1440) throw Error("Multi-day");
			const rule = event.getFirstPropertyValue("rrule");
			let repeat: Item["repeat"] = "none",
				until = "";
			if (rule) {
				if (
					!(rule instanceof ICAL.Recur) ||
					rule.count ||
					rule.interval !== 1 ||
					!["DAILY", "WEEKLY", "MONTHLY"].includes(rule.freq)
				)
					throw Error("Unsupported rule");
				if (Object.keys(rule.parts).length) {
					if (
						rule.freq !== "MONTHLY" ||
						Object.keys(rule.parts).length !== 1 ||
						String(rule.parts.BYMONTHDAY) !== "-1"
					)
						throw Error("Complex rule");
					repeat = "last";
				} else repeat = rule.freq.toLowerCase() as Item["repeat"];
				if (rule.until) until = read(rule.until, zone).date;
			}
			const excluded = event
				.getAllProperties("exdate")
				.flatMap((p) =>
					p.getValues().map((v) => read(v, p.getParameter("tzid")).date),
				);
			result.items.push(
				make("event", String(event.getFirstPropertyValue("summary") ?? ""), {
					date: start.date,
					time: start.time,
					duration,
					repeat,
					until,
					excluded,
					body: String(event.getFirstPropertyValue("description") ?? ""),
				}),
			);
		} catch {
			result.errors.push(j + 1);
		}
	});
	return result;
}
