import { occurs, type Item } from "./model";

export const agendaKinds = [
	"workout",
	"task",
	"event",
	"study",
	"habit",
	"routine",
] as const;
export function dayItems(items: Item[], day: string) {
	return items
		.filter(
			(i) =>
				agendaKinds.some((k) => k === i.kind) &&
				!["trash", "inbox", "paused"].includes(i.state) &&
				(occurs(i, day) || (i.kind === "task" && !i.date && i.due === day)),
		)
		.sort(
			(a, b) =>
				(a.time || "25").localeCompare(b.time || "25") ||
				b.priority - a.priority,
		);
}
export const finished = (i: Item, day: string) =>
	i.state === "done" || i.logs.includes(day);
export function toggleActivity(i: Item, day: string): Item {
	if (i.repeat === "none")
		return {
			...i,
			state: finished(i, day) ? "open" : "done",
			logs: i.logs.filter((d) => d !== day),
		};
	return {
		...i,
		logs: i.logs.includes(day)
			? i.logs.filter((d) => d !== day)
			: [...i.logs, day],
	};
}
