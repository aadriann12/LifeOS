import { occurs, pending, shift, type Item } from "./model";
export function dailyMetrics(items: Item[], day: string) {
	const planned = items.filter(
		(i) =>
			i.kind === "task" &&
			i.state !== "paused" &&
			i.state !== "inbox" &&
			i.state !== "trash" &&
			occurs(i, day),
	);
	const completed = planned.filter(
		(i) => i.state === "done" || i.logs.includes(day),
	);
	const habits = items.filter(
		(i) => i.kind === "habit" && pending(i) && occurs(i, day),
	);
	const logged = habits.filter((i) => i.logs.includes(day));
	const sessions = items.filter(
		(i) => i.kind === "session" && i.state !== "trash" && i.date === day,
	);
	return {
		planned,
		completed,
		habits,
		logged,
		sessions,
		minutes: sessions.reduce((a, b) => a + b.duration, 0),
	};
}
export function habitStats(i: Item, today: string) {
	const logs = new Set(i.logs);
	let streak = 0,
		best = 0,
		total = 0,
		done = 0;
	const history = Array.from({ length: 365 }, (_, j) => {
		const d = shift(today, j - 364);
		if (!occurs(i, d)) return { d, state: "off" };
		total++;
		if (logs.has(d)) {
			done++;
			streak++;
			best = Math.max(best, streak);
			return { d, state: "yes" };
		}
		if (d !== today) streak = 0;
		return { d, state: "open" };
	});
	return { streak, best, total, done, history };
}
