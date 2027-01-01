import { TrainingFilter } from "./agenda";
import { dayItems } from "../lib/agenda";
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Dumbbell, LayoutGrid } from "lucide-react";
import {
	format,
	startOfWeek,
	addMonths,
	addYears,
	getDaysInMonth,
} from "date-fns";
import { shift, occurs, type Item } from "../lib/model";
import type { Translate } from "../lib/navigation";
export function Calendar({
	day,
	today,
	selectDay,
	t,
	items,
	render,
}: {
	day: string;
	today: string;
	selectDay: (d: string) => void;
	t: Translate;
	items: Item[];
	render: (d: string, workouts: boolean) => ReactNode;
}) {
	const [workouts, filter] = useState(false);
	const [view, change] = useState(1);
	const date = new Date(day + "T12:00");
	const fmt = (x: Date) => format(x, "yyyy-MM-dd");
	const first = fmt(startOfWeek(date, { weekStartsOn: 1 }));
	const days = view === 0 ? 1 : view === 3 ? 30 : 7;
	const move = (n: number) =>
		selectDay(
			view === 5
				? fmt(addYears(date, n))
				: view === 4
					? fmt(addMonths(date, n))
					: shift(day, n * days),
		);
	const events = items.filter(
		(i) =>
			["task", "habit", "event", "routine", "workout", "study"].includes(
				i.kind,
			) &&
			(!workouts || i.kind === "workout") &&
			i.state !== "paused" &&
			i.state !== "inbox",
	);
	function month(m: number) {
		const start = new Date(date.getFullYear(), m, 1, 12);
		return (
			<section key={m}>
				<h3>
					{start.toLocaleDateString(t("es", "en"), {
						month: "long",
						year: "numeric",
					})}
				</h3>
				<div className="month">
					{Array.from({ length: 7 }, (_, j) => (
						<small key={shift(first, j)}>
							{new Date(shift(first, j) + "T12:00").toLocaleDateString(
								t("es", "en"),
								{ weekday: "short" },
							)}
						</small>
					))}
					{Array.from({ length: getDaysInMonth(start) }, (_, j) => {
						const d = shift(fmt(start), j);
						const list = events.filter((i) => occurs(i, d));
						return (
							<button
								type="button"
								className={d === day ? "active" : ""}
								key={d}
								style={{
									gridColumnStart: j
										? undefined
										: ((start.getDay() + 6) % 7) + 1,
								}}
								onClick={() => {
									selectDay(d);
									change(0);
								}}
							>
								<b>{j + 1}</b>
								{list.length > 0 && <small>{list.length}</small>}
								{view === 4 &&
									list
										.slice(0, 2)
										.map((i) => <span key={i.id}>{i.title}</span>)}
							</button>
						);
					})}
				</div>
			</section>
		);
	}
	return (
		<article className="calendar">
			<header className="dateNav">
				<button
					type="button"
					title={t("Anterior", "Previous")}
					onClick={() => move(-1)}
				>
					<ChevronLeft />
				</button>
				<label className="pickDay">
					<span>
						{date.toLocaleDateString(t("es", "en"), {
							month: "long",
							year: "numeric",
						})}
					</span>
					<input
						aria-label={t("Calendario", "Calendar")}
						type="date"
						value={day}
						onChange={(e) => {
							if (e.target.value) selectDay(e.target.value);
						}}
					/>
				</label>
				<button
					type="button"
					title={t("Siguiente", "Next")}
					onClick={() => move(1)}
				>
					<ChevronRight />
				</button>
				<button type="button" className="text" onClick={() => selectDay(today)}>
					{t("Hoy", "Today")}
				</button>

				<label className="pickView">
					<LayoutGrid size={18} />
					<select
						aria-label={t("Vista", "View")}
						value={view}
						onChange={(e) => change(+e.target.value)}
					>
						{["Día", "Semana", "7 días", "Agenda", "Mes", "Año"].map((v, j) => (
							<option key={v} value={j}>
								{t(v, ["Day", "Week", "7 days", "Agenda", "Month", "Year"][j])}
							</option>
						))}
					</select>
				</label>
			</header>
			<div className="weekTools">
				<button
					type="button"
					aria-pressed={view === 0}
					onClick={() => change(0)}
				>
					{t("Día", "Day")}
				</button>
				<button
					type="button"
					aria-pressed={view === 1}
					onClick={() => change(1)}
				>
					{t("Semana", "Week")}
				</button>
				<TrainingFilter
					active={workouts}
					t={t}
					change={() => filter(!workouts)}
				/>
			</div>
			{view >= 2 && (
				<h3>
					{t(
						["", "", "7 días", "Agenda", "Mes", "Año"][view],
						["", "", "7 days", "Agenda", "Month", "Year"][view],
					)}
				</h3>
			)}
			{(view === 0 || view === 1) && (
				<div className="dayStrip">
					{Array.from({ length: 7 }, (_, j) => shift(first, j)).map((d) => {
						const current = new Date(d + "T12:00");
						const scheduled = dayItems(events, d);
						return (
							<button
								type="button"
								key={d}
								aria-pressed={d === day}
								aria-current={d === today ? "date" : undefined}
								aria-label={
									current.toLocaleDateString(t("es", "en"), {
										dateStyle: "full",
									}) +
									" · " +
									scheduled.length +
									t(" actividades", " activities")
								}
								onClick={() => {
									selectDay(d);
									change(0);
								}}
							>
								<small>
									{current
										.toLocaleDateString(t("es", "en"), { weekday: "short" })
										.slice(0, 2)}
								</small>
								{current.getDate()}
								<span className="dayMarks">
									{scheduled.some((i) => i.kind === "workout") && (
										<Dumbbell size={14} />
									)}
									{scheduled.length > 0 && <b>{scheduled.length}</b>}
								</span>
							</button>
						);
					})}
				</div>
			)}
			{view === 4 ? (
				month(date.getMonth())
			) : view === 5 ? (
				<div className="year">
					{Array.from({ length: 12 }, (_, m) => month(m))}
				</div>
			) : (
				Array.from({ length: days }, (_, j) =>
					shift(view === 1 ? first : day, j),
				)
					.filter((d) => view !== 3 || events.some((i) => occurs(i, d)))
					.map((d) => render(d, workouts))
			)}
			{view === 3 &&
				!events.some((i) =>
					Array.from({ length: 30 }, (_, j) => shift(day, j)).some((d) =>
						occurs(i, d),
					),
				) && (
					<p>
						{t(
							"Sin planes en los próximos 30 días",
							"No plans in the next 30 days",
						)}
					</p>
				)}
		</article>
	);
}
