import { useState } from "react";
import { make, type Data } from "../lib/model";
import { nav, pages } from "../lib/navigation";

export function Onboarding({
	data,
	submit,
}: {
	data: Data;
	submit: (next: Data) => void;
}) {
	const [p, set] = useState(data.prefs),
		[step, next] = useState(0),
		[goal, write] = useState("");
	const t = (a: string, b: string) => (p.en ? b : a);
	const titles = [
		t("Tu perfil", "Your profile"),
		t("Intereses", "Interests"),
		t("Disponibilidad", "Availability"),
		t("Primer objetivo", "First goal"),
		t("Personalización", "Personalization"),
	];
	function finish() {
		const items = goal.trim()
			? [make("goal", goal), ...data.items]
			: data.items;
		submit({ prefs: { ...p, ready: true }, items });
	}
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (step === 4) finish();
				else next(step + 1);
			}}
		>
			<progress max={5} value={step + 1} />
			<h3>
				{step + 1} / 5 · {titles[step]}
			</h3>
			{step === 0 && (
				<>
					<label>
						{t("Nombre", "Name")}
						<input
							maxLength={80}
							value={p.name}
							onChange={(e) => set({ ...p, name: e.target.value })}
						/>
					</label>
					<label>
						Idioma / Language
						<select
							value={+p.en}
							onChange={(e) => set({ ...p, en: !!+e.target.value })}
						>
							<option value={0}>Español</option>
							<option value={1}>English</option>
						</select>
					</label>
					<label>
						{t("Zona horaria", "Time zone")}
						<select
							value={p.zone}
							onChange={(e) => set({ ...p, zone: e.target.value })}
						>
							{[
								...new Set([
									p.zone,
									"UTC",
									...Intl.supportedValuesOf("timeZone"),
								]),
							].map((z) => (
								<option key={z}>{z}</option>
							))}
						</select>
					</label>
				</>
			)}
			{step === 1 && (
				<div className="fields">
					{[
						"Organización general",
						"Estudios",
						"Trabajo",
						"Productividad",
						"Deporte",
						"Bienestar",
						"Finanzas",
						"Desarrollo personal",
						"Proyectos personales",
						"Otros",
					].map((a, j) => (
						<label className="row" key={a}>
							<input
								type="checkbox"
								checked={p.interests.includes(j)}
								onChange={() =>
									set({
										...p,
										interests: p.interests.includes(j)
											? p.interests.filter((x) => x !== j)
											: [...p.interests, j],
									})
								}
							/>
							{t(
								a,
								[
									"Organization",
									"Study",
									"Work",
									"Productivity",
									"Sports",
									"Wellbeing",
									"Finance",
									"Personal growth",
									"Projects",
									"Other",
								][j],
							)}
						</label>
					))}
				</div>
			)}
			{step === 2 && (
				<>
					{(["start", "end"] as const).map((k) => (
						<label key={k}>
							{k === "start" ? t("Desde", "From") : t("Hasta", "Until")}
							<input
								type="time"
								required
								value={p[k]}
								onChange={(e) => set({ ...p, [k]: e.target.value })}
							/>
						</label>
					))}
					<Days
						days={p.days}
						en={p.en}
						change={(days) => set({ ...p, days })}
					/>
				</>
			)}
			{step === 3 && (
				<label>
					{t("¿Qué te gustaría conseguir?", "What would you like to achieve?")}
					<input
						value={goal}
						maxLength={240}
						onChange={(e) => write(e.target.value)}
					/>
				</label>
			)}
			{step === 4 && (
				<>
					<label>
						{t("Tema", "Theme")}
						<select
							value={p.theme}
							onChange={(e) =>
								set({ ...p, theme: e.target.value as typeof p.theme })
							}
						>
							<option value="light">{t("Claro", "Light")}</option>
							<option value="dark">{t("Oscuro", "Dark")}</option>
							<option value="auto">Auto</option>
						</select>
					</label>
					<div className="fields">
						{pages.slice(4, 12).map((k) => (
							<label className="row" key={k}>
								<input
									type="checkbox"
									checked={!p.hidden.includes(k)}
									onChange={() =>
										set({
											...p,
											hidden: p.hidden.includes(k)
												? p.hidden.filter((x) => x !== k)
												: [...p.hidden, k],
										})
									}
								/>
								{t(nav[k][1], nav[k][2])}
							</label>
						))}
					</div>
				</>
			)}
			<div className="row">
				{step > 0 && (
					<button type="button" onClick={() => next(step - 1)}>
						{t("Atrás", "Back")}
					</button>
				)}
				<button
					type="button"
					onClick={() =>
						submit({ ...data, prefs: { ...data.prefs, ready: true } })
					}
				>
					{t("Omitir todo", "Skip all")}
				</button>
				<button
					type="submit"
					className="primary push"
					disabled={p.start >= p.end}
				>
					{step === 4 ? t("Finalizar", "Finish") : t("Continuar", "Continue")}
				</button>
			</div>
		</form>
	);
}
export function Days({
	days,
	en,
	change,
}: {
	days: number[];
	en: boolean;
	change: (days: number[]) => void;
}) {
	return (
		<div className="row">
			{[1, 2, 3, 4, 5, 6, 0].map((j) => (
				<button
					type="button"
					key={j}
					aria-pressed={days.includes(j)}
					className={days.includes(j) ? "active" : ""}
					onClick={() =>
						change(
							days.includes(j) ? days.filter((x) => x !== j) : [...days, j],
						)
					}
				>
					{
						(en
							? "Sun Mon Tue Wed Thu Fri Sat"
							: "Dom Lun Mar Mié Jue Vie Sáb"
						).split(" ")[j]
					}
				</button>
			))}
		</div>
	);
}
