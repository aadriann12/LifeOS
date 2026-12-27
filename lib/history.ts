import type { Item } from "./model";

// Keep small revisions local to each entry. Drop oldest revisions before crossing the payload budget.
export function revise(
	previous: Item | undefined,
	next: Item,
	now = Date.now(),
): Item {
	if (!previous || next.kind !== previous.kind)
		return { ...next, versions: undefined };
	const versions = previous.versions ?? [];
	if (!["note", "task", "goal"].includes(next.kind)) return next;
	const { title, body, date, time, state, value } = previous;
	if (
		title === next.title &&
		body === next.body &&
		date === next.date &&
		time === next.time &&
		state === next.state &&
		value === next.value
	)
		return { ...next, versions };
	const revision = { title, body, date, time, state, value, at: now };
	const result = [revision, ...versions].slice(0, 12);
	const encoder = new TextEncoder();
	while (
		result.length &&
		encoder.encode(JSON.stringify(result)).length > 180000
	)
		result.pop();
	return { ...next, versions: result };
}
