import { useState, type ReactNode } from "react";
import { dailyMetrics, habitStats } from "../lib/metrics";
import { shift, type Item } from "../lib/model";
import type { Translate } from "../lib/navigation";
type Props = { t: Translate; today: string; items: Item[] };
export function Metrics({
	items,
	t,
	today,
	rows,
}: Props & { rows: (list: Item[]) => ReactNode }) {
	const [range, span] = useState(7),
		[end, set] = useState(today),
		[label, choose] = useState(""),
		[selected, select] = useState("");
	const source = items.filter((i) =>
		["task", "habit", "session"].includes(i.kind),
	);
	const filtered = source.filter((i) => !label || i.label === label);
	const days = Array.from({ length: range }, (_, j) => {
		const day = shift(end, j + 1 - range);
		return { day, ...dailyMetrics(filtered, day) };
	});
	const sessions = days.flatMap((x) => x.sessions);
	const total = days.reduce((a, b) => a + b.minutes, 0);
	const max = Math.max(1, ...days.map((x) => x.minutes));
	const tasks = days.flatMap((x) => x.planned);
	const habits = days.flatMap((x) => x.habits);
	return (
		<article>
			<header>
				<select
					aria-label={t("Periodo", "Range")}
					value={range}
					onChange={(e) => {
						span(+e.target.value);
						select("");
					}}
				>
					{[1, 7, 30, 90, 365].map((n) => (
						<option key={n} value={n}>
							{n} {t("días", "days")}
						</option>
					))}
				</select>
				<input
					aria-label={t("Hasta", "Through")}
					type="date"
					value={end}
					onChange={(e) => {
						if (e.target.value) set(e.target.value);
						select("");
					}}
				/>
				<select
					value={label}
					aria-label={t("Categoría", "Category")}
					onChange={(e) => choose(e.target.value)}
				>
					<option value="">
						{t("Todas las categorías", "All categories")}
					</option>
					{[...new Set(source.map((i) => i.label).filter(Boolean))].map((l) => (
						<option key={l}>{l}</option>
					))}
				</select>
			</header>
			<h2>
				{total} min · {t("Tiempo registrado", "Recorded time")}
			</h2>
			<p>
				{t("Tareas planificadas completadas", "Completed planned tasks")}{" "}
				{tasks.length
					? days.flatMap((x) => x.completed).length + "/" + tasks.length
					: "—"}{" "}
				· {t("Hábitos", "Habits")}{" "}
				{habits.length
					? days.flatMap((x) => x.logged).length + "/" + habits.length
					: "—"}
			</p>
			<small>
				{t(
					"Selecciona una fecha para ver sus registros.",
					"Choose a date to view records.",
				)}
			</small>
			{days
				.slice()
				.reverse()
				.map((x) => (
					<section key={x.day}>
						<button
							type="button"
							className="metric"
							aria-expanded={selected === x.day}
							onClick={() => select(selected === x.day ? "" : x.day)}
						>
							<span>{x.day}</span>
							<progress value={x.minutes} max={max} />
							{x.minutes} min
						</button>
						{selected === x.day &&
							rows([...x.planned, ...x.habits, ...x.sessions])}
					</section>
				))}
			<h3>{t("Sesiones", "Sessions")}</h3>
			{rows(sessions)}
		</article>
	);
}
export function Heatmaps({
	items,
	t,
	today,
	save,
}: Props & { save: (i: Item) => void }) {
	return (
		<article>
			<h2>{t("Últimos 365 días", "Last 365 days")}</h2>
			{items.map((i) => {
				const stats = habitStats(i, today);
				return (
					<details key={i.id}>
						<summary>
							{i.title} · {stats.done}/{stats.total}
						</summary>
						<p>
							{t("Racha", "Streak")} {stats.streak} · {t("Mejor", "Best")}{" "}
							{stats.best}
						</p>
						<div className="heat">
							{stats.history.map(({ d, state }) => (
								<button
									type="button"
									title={d}
									key={d}
									aria-label={d}
									disabled={state === "off"}
									aria-pressed={state === "yes"}
									onClick={() =>
										save({
											...i,
											logs:
												state === "yes"
													? i.logs.filter((x) => x !== d)
													: [...i.logs, d],
										})
									}
								/>
							))}
						</div>
					</details>
				);
			})}
		</article>
	);
}
