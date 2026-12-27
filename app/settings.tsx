import { Days } from "./onboarding";
import { useState } from "react";
import { nav, pages, type Translate } from "../lib/navigation";
import { mobileOptions, type Data } from "../lib/model";
export function SettingsForm({
	data,
	t,
	submit,
}: {
	data: Data;
	t: Translate;
	submit: (p: Data["prefs"]) => void;
}) {
	const [p, set] = useState(data.prefs);
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				submit({ ...p, ready: true });
			}}
		>
			<div className="fields">
				<label>
					{t("Nombre", "Name")}
					<input
						value={p.name}
						onChange={(e) => set({ ...p, name: e.target.value })}
					/>
				</label>
				<label>
					Idioma / Language
					<select
						value={+p.en}
						onChange={(e) => set({ ...p, en: e.target.value === "1" })}
					>
						<option value="0">Español</option>
						<option value="1">English</option>
					</select>
				</label>
				<label>
					{t("Tema", "Theme")}
					<select
						value={p.theme}
						onChange={(e) =>
							set({ ...p, theme: e.target.value as typeof p.theme })
						}
					>
						{["light", "dark", "auto", "contrast"].map((v, j) => (
							<option value={v} key={v}>
								{t(["Claro", "Oscuro", "Automático", "Alto contraste"][j], v)}
							</option>
						))}
					</select>
				</label>
				<label>
					{t("Acento", "Accent")}
					<input
						type="color"
						value={p.accent}
						onChange={(e) => set({ ...p, accent: e.target.value })}
					/>
				</label>
				{(["start", "end"] as const).map((k) => (
					<label key={k}>
						{k === "start" ? t("Inicio", "Start") : t("Fin", "End")}
						<input
							type="time"
							required
							value={p[k]}
							onChange={(e) => set({ ...p, [k]: e.target.value })}
						/>
					</label>
				))}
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
				<label>
					{t("Margen %", "Buffer %")}
					<input
						type="number"
						min="5"
						max="80"
						required
						value={p.margin}
						onChange={(e) => set({ ...p, margin: +e.target.value })}
					/>
				</label>
			</div>
			<Days days={p.days} en={p.en} change={(days) => set({ ...p, days })} />
			{(["compact", "simple"] as const).map((k) => (
				<label className="row" key={k}>
					<input
						type="checkbox"
						checked={p[k]}
						onChange={() => set({ ...p, [k]: !p[k] })}
					/>
					{k === "compact"
						? t("Compacto", "Compact")
						: t("Panel simple", "Simple dashboard")}
				</label>
			))}
			<details>
				<summary>{t("Módulos visibles", "Visible modules")}</summary>
				<div className="fields">
					{pages.slice(1, 13).map((k) => (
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
			</details>
			<details>
				<summary>{t("Accesos del móvil", "Mobile shortcuts")}</summary>
				{p.shortcuts.map((id, j) => (
					<label key={id}>
						{t("Acceso", "Shortcut")} {j + 1}
						<select
							value={id}
							onChange={(e) => {
								const shortcuts = p.shortcuts.slice();
								shortcuts[j] = e.target.value as typeof id;
								set({ ...p, shortcuts });
							}}
						>
							{mobileOptions.map((k) => (
								<option
									key={k}
									value={k}
									disabled={id !== k && p.shortcuts.includes(k)}
								>
									{t(nav[k][1], nav[k][2])}
								</option>
							))}
						</select>
					</label>
				))}
			</details>
			<small>Ctrl / ⌘ K · {t("Buscar", "Search")}</small>
			<button type="submit" className="primary" disabled={p.start >= p.end}>
				{t("Guardar", "Save")}
			</button>
		</form>
	);
}
