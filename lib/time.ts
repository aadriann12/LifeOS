import { type Item, minutes } from "./model";

export function overlaps(a: Item, b: Item) {
	if (
		a.id === b.id ||
		a.kind !== "session" ||
		b.kind !== "session" ||
		a.state === "trash" ||
		b.state === "trash" ||
		!a.time ||
		!b.time ||
		!a.date ||
		!b.date
	)
		return false;
	const start = (x: Item) => Date.parse(x.date) / 60000 + minutes(x.time);
	return start(a) < start(b) + b.duration && start(b) < start(a) + a.duration;
}
export function timeTotals(items: Item[]) {
	const totals = new Map<string, number>(),
		byID = new Map(items.map((i) => [i.id, i]));
	for (const session of items) {
		if (session.kind !== "session" || session.state === "trash") continue;
		const seen = new Set<string>();
		let parent = byID.get(session.parent);
		while (parent && !seen.has(parent.id)) {
			seen.add(parent.id);
			totals.set(parent.id, (totals.get(parent.id) ?? 0) + session.duration);
			parent = byID.get(parent.parent);
		}
	}
	return totals;
}
