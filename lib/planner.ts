import {
	type Data,
	type Item,
	clock,
	minutes,
	occurs,
	pending,
	shift,
} from "./model";
import { TZDate } from "@date-fns/tz";
export function score(i: Item, date: string) {
	return (
		i.priority * 10 +
		(i.due
			? Math.max(
					0,
					25 - ((Date.parse(i.due) - Date.parse(date)) / 86400000) * 4,
				)
			: 0) +
		(i.parent ? 5 : 0)
	);
}
export function plan(
	{ items, prefs: p }: Data,
	day: string,
	now: number,
	days = 1,
	reflow = false,
) {
	const horizon = shift(day, days - 1);
	const candidates = items
		.filter(
			(i) =>
				i.kind === "task" &&
				pending(i) &&
				(!i.date || i.date <= horizon) &&
				(!i.time ||
					(reflow &&
						i.date >= day &&
						(!i.date || i.date > day || minutes(i.time) >= now))) &&
				i.repeat === "none",
		)
		.sort((a, b) => score(b, day) - score(a, day));
	const waiting = new Set(candidates),
		blocks: Item[] = [];
	const finished = new Set(
		items.filter((i) => i.state === "done").map((i) => i.id),
	);
	let free = 0,
		conflicts = 0;
	for (let k = 0; k < days; k++) {
		const date = shift(day, k),
			start = Math.max(k ? 0 : now, minutes(p.start)),
			end = minutes(p.end);
		const midnight = new TZDate(date + "T00:00:00Z", p.zone);
		const [year, month, d] = date.split("-").map(Number);
		midnight.setFullYear(year, month - 1, d);
		midnight.setHours(0, 0, 0, 0);
		const next = new TZDate(+midnight, p.zone);
		next.setDate(next.getDate() + 1);
		if (!p.days.includes(midnight.getDay()) || +next - +midnight !== 86400000)
			continue;
		const busy = new Set<number>();
		for (const i of items) {
			if (
				waiting.has(i) ||
				!["event", "task", "routine", "habit", "workout", "study"].includes(
					i.kind,
				) ||
				["trash", "paused"].includes(i.state) ||
				(!i.time && i.kind !== "event")
			)
				continue;
			for (const offset of [-1, 0]) {
				if (!occurs(i, shift(date, offset))) continue;
				const a = offset * 1440 + minutes(i.time);
				for (
					let t = Math.max(0, a);
					t < Math.min(1440, a + (i.time ? i.duration : 1440));
					t++
				) {
					if (busy.has(t)) conflicts++;
					busy.add(t);
				}
			}
		}
		let capacity = 0;
		for (let t = start; t < end; t++) if (!busy.has(t)) capacity++;
		let remaining = Math.floor((capacity * (100 - p.margin)) / 100);
		for (let t = start; t < end && remaining > 0 && waiting.size; t++) {
			if (busy.has(t)) continue;
			let stop = t;
			while (stop < end && !busy.has(stop)) stop++;
			const pick = candidates.find(
				(i) =>
					waiting.has(i) &&
					(!i.depends || finished.has(i.depends)) &&
					(!i.due || i.due >= date) &&
					(!i.date || i.date <= date) &&
					i.duration <= remaining &&
					t + i.duration <= stop,
			);
			if (!pick) {
				t = stop - 1;
				continue;
			}
			blocks.push({ ...pick, time: clock(t), date });
			waiting.delete(pick);
			finished.add(pick.id);
			remaining -= pick.duration;
			capacity -= pick.duration;
			t += pick.duration + 4;
		}
		free += capacity;
	}
	if (reflow && [...waiting].some((i) => i.time))
		return { blocks: [], missed: candidates, free: 0, conflicts };
	return { blocks, missed: [...waiting], free, conflicts };
}
