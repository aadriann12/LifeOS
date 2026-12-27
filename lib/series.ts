import { type Item, shift, occurs } from "./model";
export type Scope = "one" | "future" | "all";
export function splitSeries(source: Item, day: string, scope: Scope) {
	if (
		!occurs(source, day) ||
		source.repeat === "none" ||
		source.kind !== "event"
	)
		throw Error("Invalid event occurrence");
	if (scope === "all" || (scope === "future" && source.date === day))
		return { draft: source };
	const one = scope === "one";
	const original: Item = one
		? { ...source, excluded: [...source.excluded, day] }
		: {
				...source,
				until: shift(day, -1),
				excluded: source.excluded.filter((x) => x < day),
			};
	const draft: Item = {
		...source,
		id: crypto.randomUUID(),
		date: day,
		repeat: one ? "none" : source.repeat,
		until: one ? "" : source.until,
		excluded: one ? [] : source.excluded.filter((x) => x >= day),
		created: Date.now(),
	};
	return { original, draft };
}
