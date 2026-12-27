import { useState } from "react";
import {
	plan,
	score,
	modes,
	commitPlan,
	reversePlan,
	type Mode,
} from "../lib/planner";
import type { Data } from "../lib/model";
import type { Translate } from "../lib/navigation";

export function Planning({
	data,
	today,
	minute,
	t,
	submit,
}: {
	data: Data;
	today: string;
	minute: number;
	t: Translate;
	submit: (v: Data) => void;
}) {
	const [range, span] = useState(1),
		[reflow, replan] = useState(false),
		[mode, choose] = useState<Mode>("balanced"),
		[custom, reserve] = useState(data.prefs.margin),
		[travel, commute] = useState(0),
		[energy, limit] = useState(3);
	const margin =
		mode === "custom"
			? custom
			: Math.max(
					data.prefs.margin,
					mode === "light" ? 50 : mode === "flexible" ? 30 : 5,
				);
	const pause = mode === "focus" ? 15 : 5;
	const proposal = plan(
		{ ...data, prefs: { ...data.prefs, margin } },
		today,
		minute + 1,
		range,
		reflow,
		mode,
		pause,
		travel,
		energy,
	);
	const reversed = reversePlan(data);
	return (
		<>
			<div className="fields">
				<label>
					{t("Periodo", "Period")}
					<select value={range} onChange={(e) => span(+e.target.value)}>
						<option value={1}>{t("Hoy", "Today")}</option>
						<option value={7}>7 {t("días", "days")}</option>
					</select>
				</label>
				<label>
					{t("Modo", "Mode")}
					<select value={mode} onChange={(e) => choose(e.target.value as Mode)}>
						{modes.map((k, j) => (
							<option key={k} value={k}>
								{t(
									[
										"Equilibrado",
										"Flexible",
										"Concentración",
										"Fechas límite",
										"Día ligero",
										"Personalizado",
									][j],
									k,
								)}
							</option>
						))}
					</select>
				</label>
				<label>
					{t("Energía disponible", "Available energy")}
					<select value={energy} onChange={(e) => limit(+e.target.value)}>
						{[1, 2, 3].map((n) => (
							<option key={n}>{n}</option>
						))}
					</select>
				</label>
				<label>
					{t("Traslado por evento (min)", "Travel per event (min)")}
					<select value={travel} onChange={(e) => commute(+e.target.value)}>
						{[0, 5, 10, 15, 20, 30, 45, 60].map((n) => (
							<option key={n}>{n}</option>
						))}
					</select>
				</label>
				{mode === "custom" && (
					<label>
						{t("Margen", "Buffer")}
						<input
							type="range"
							min={5}
							max={80}
							value={custom}
							onChange={(e) => reserve(+e.target.value)}
						/>
					</label>
				)}
			</div>
			<button
				type="button"
				className={reflow ? "active" : "text"}
				aria-pressed={reflow}
				onClick={() => replan(!reflow)}
			>
				{t("Reorganizar lo que queda del día", "Replan remaining day")}
			</button>
			<p>
				{proposal.free} min {t("libres", "free")} · {margin}%{" "}
				{t("de margen", "buffer")} · {pause} min{" "}
				{t("entre tareas", "between tasks")}
			</p>
			{!!proposal.conflicts && (
				<p role="alert">
					{proposal.conflicts} min{" "}
					{t("solapados con reservas", "reservation overlaps")}
				</p>
			)}
			{proposal.blocks.map((i) => (
				<p key={i.id}>
					<b>
						{i.date} · {i.time} — {i.title}
					</b>
					<br />
					{i.duration} min · {score(i, today, mode)} pts ·{" "}
					{t("Primer hueco disponible", "First available opening")} ·{" "}
					{t("Prioridad", "Priority")} {i.priority}
					{i.due ? " · " + i.due : ""}
				</p>
			))}
			{!!proposal.missed.length && (
				<details open={proposal.missed.length < 12}>
					<summary>
						{proposal.missed.length} · {t("Sin programar", "Unscheduled")}
					</summary>
					{proposal.missed.map((i) => (
						<p key={i.id}>
							{i.title} ·{" "}
							{i.energy > energy
								? t("Energía insuficiente", "Energy limit")
								: i.due && i.due < today
									? t("Plazo vencido", "Past deadline")
									: i.depends
										? t(
												"Dependencia o falta de tiempo",
												"Dependency or no time",
											)
										: t("Sin hueco suficiente", "No suitable opening")}
						</p>
					))}
				</details>
			)}
			{!proposal.blocks.length && (
				<p>
					{t(
						"No hay cambios para aplicar. Revisa horarios y plazos.",
						"No changes. Check availability and deadlines.",
					)}
				</p>
			)}
			<button
				type="button"
				className="primary"
				disabled={!proposal.blocks.length}
				onClick={() => submit(commitPlan(data, proposal.blocks))}
			>
				{t("Aplicar plan", "Apply plan")}
			</button>
			{!!data.prefs.lastPlan.length && (
				<details>
					<summary>{t("Última planificación", "Last plan")}</summary>
					{data.prefs.lastPlan.map((c) => (
						<p key={c.id}>
							{data.items.find((x) => x.id === c.id)?.title} · {c.date} {c.time}{" "}
							→ {c.afterDate} {c.afterTime}
						</p>
					))}
					{reversed ? (
						<button
							type="button"
							className="outline"
							onClick={() => submit(reversed)}
						>
							{t("Restaurar horarios anteriores", "Restore previous schedule")}
						</button>
					) : (
						<p>
							{t(
								"Los horarios han cambiado. No se pueden restaurar sin revisar.",
								"Times have changed. Review before restoring.",
							)}
						</p>
					)}
				</details>
			)}
		</>
	);
}
