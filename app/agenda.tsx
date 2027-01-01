import { useState } from "react";
import { Check, ChevronDown, Clock3, Dumbbell, Plus } from "lucide-react";
import { dayItems, finished, toggleActivity } from "../lib/agenda";
import { nav, type Translate } from "../lib/navigation";
import type { Item } from "../lib/model";

type Props = {
	day: string;
	items: Item[];
	t: Translate;
	edit: (i: Item, d: string) => void;
	update: (i: Item) => Promise<boolean>;
	add: (day: string) => void;
	busy: boolean;
};
export function Agenda({
	day,
	items,
	t,
	edit,
	update,
	add,
	busy,
	workouts = false,
}: Props & { workouts?: boolean }) {
	const all = dayItems(items, day).filter(
		(i) => !workouts || i.kind === "workout",
	);
	const completed = all.filter((i) => finished(i, day)).length;
	const [pending, filter] = useState(false);
	const list = all.filter((i) => !pending || !finished(i, day));
	const locale = t("es", "en");
	const date = new Date(day + "T12:00");
	if (!all.length && workouts)
		return (
			<section className="dailyPlan restDay">
				<div>
					<h3>
						{date.toLocaleDateString(locale, {
							weekday: "long",
							day: "numeric",
						})}
					</h3>
					<small>{t("Sin entrenamientos", "No workouts")}</small>
				</div>
				<button
					type="button"
					className="text"
					aria-label={t("Añadir entrenamiento ", "Add workout ") + day}
					onClick={() => add(day)}
				>
					<Plus />
				</button>
			</section>
		);
	return (
		<section className="dailyPlan">
			<div className="planHead">
				<div>
					<h3>
						{date.toLocaleDateString(locale, {
							weekday: "long",
							day: "numeric",
							month: "long",
						})}
					</h3>
					<small aria-live="polite">
						{completed} {t("de", "of")} {all.length}{" "}
						{t("completadas", "complete")}
					</small>
				</div>
				<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
					<circle
						cx="22"
						cy="22"
						r="18"
						fill="none"
						stroke="var(--line)"
						strokeWidth="4"
					/>
					<circle
						cx="22"
						cy="22"
						r="18"
						fill="none"
						stroke="var(--accent)"
						strokeLinecap="round"
						strokeWidth="4"
						transform="rotate(-90 22 22)"
						pathLength="100"
						strokeDasharray={(100 * completed) / (all.length || 1) + " 100"}
					/>
					<path
						d="M15 22l5 5 9-10"
						fill="none"
						stroke="var(--link)"
						strokeWidth="2.4"
						strokeLinecap="round"
					/>
				</svg>
			</div>
			<div className="planActions">
				<button type="button" className="text" onClick={() => add(day)}>
					<Plus size={16} />
					{t("Entrenamiento", "Workout")}
				</button>
				{!!all.length && (
					<button
						type="button"
						aria-pressed={pending}
						onClick={() => filter(!pending)}
					>
						{pending
							? t("Ver todo", "Show all")
							: t("Solo pendientes", "Show pending")}
					</button>
				)}
			</div>
			{!list.length && (
				<p className="muted">
					{all.length
						? t("Todo listo por hoy.", "All done for the day.")
						: workouts
							? t("Sin entrenamientos.", "No workouts.")
							: t(
									"Día libre. Usa + para añadir una actividad.",
									"Free day. Use + to add an activity.",
								)}
				</p>
			)}
			{list.map((i) => {
				const [Icon, es, en] = nav[i.kind];
				const done = finished(i, day);
				return (
					<div
						key={i.id}
						className={"activity kind-" + i.kind + (done ? " complete" : "")}
					>
						<button
							type="button"
							className="activityTitle"
							onClick={() => edit(i, day)}
						>
							<span className="activityIcon">
								<Icon size={20} />
							</span>
							<span>
								<small>
									{i.time || t("Sin hora", "Anytime")} · {t(es, en)}
								</small>
								<strong>{i.title}</strong>
								<small>
									<Clock3 size={13} />
									{i.duration} min {i.label && " · " + i.label}
								</small>
							</span>
						</button>
						<button
							type="button"
							className="activityCheck"
							disabled={busy}
							aria-label={t("Completar ", "Complete ") + i.title}
							aria-pressed={done}
							onClick={() => update(toggleActivity(i, day))}
						>
							<span>{done && <Check size={16} />}</span>
						</button>
						{i.body && (
							<details open={i.kind === "workout"}>
								<summary>
									{t("Detalles", "Details")}
									<ChevronDown size={15} />
								</summary>
								<div>{i.body}</div>
							</details>
						)}
					</div>
				);
			})}
		</section>
	);
}

export function TrainingFilter({
	active,
	t,
	change,
}: {
	active: boolean;
	t: Translate;
	change: () => void;
}) {
	return (
		<button
			type="button"
			className="trainingFilter"
			aria-pressed={active}
			onClick={change}
		>
			<Dumbbell size={17} />
			{t("Entrenamientos", "Workouts")}
		</button>
	);
}
