import { z } from "zod";
import { agendaKinds } from "./agenda";
import { make, type Item } from "./model";
const activity = z.strictObject({
	kind: z.enum(agendaKinds),
	title: z.string().trim().min(1).max(120),
	date: z.iso.date().regex(/^[1-9]/),
	time: z.iso.time({ precision: -1 }).optional(),
	duration: z.number().int().min(1).max(1440).optional(),
	body: z.string().max(4000).optional(),
});
export const args = z.strictObject({
	activities: z.array(activity).min(1).max(31),
});

export function previewPlan(raw: string, existing: Item[]) {
	const parsed = args.parse(
		JSON.parse(
			raw
				.trim()
				.replace(/^```(?:json)?/i, "")
				.replace(/```$/, ""),
		),
	);
	const signature = (i: Item) =>
		JSON.stringify([i.kind, i.date, i.time, i.title.trim().toLowerCase()]);
	const seen = new Set(
		existing.filter((i) => i.state !== "trash").map(signature),
	);
	const fresh: Item[] = [];
	for (const a of parsed.activities) {
		const i = make(a.kind, a.title, a);
		const key = signature(i);
		if (seen.has(key)) continue;
		seen.add(key);
		fresh.push(i);
	}
	return {
		items: fresh.sort((a, b) =>
			(a.date + a.time).localeCompare(b.date + b.time),
		),
		duplicates: parsed.activities.length - fresh.length,
	};
}
