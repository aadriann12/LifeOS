import { useState } from "react";
import { Copy } from "lucide-react";
import { previewPlan } from "../lib/calendar-import";
import { nav, type Translate } from "../lib/navigation";
import { shift, type Item } from "../lib/model";

export function CalendarImport({
	items,
	t,
	day,
	privateMode,
	busy,
	submit,
}: {
	items: Item[];
	t: Translate;
	day: string;
	privateMode: boolean;
	busy: boolean;
	submit: (v: Item[]) => void;
}) {
	const [raw, setRaw] = useState(""),
		[message, setMessage] = useState(""),
		[preview, setPreview] = useState<ReturnType<typeof previewPlan>>();
	const monday = shift(day, -((new Date(day + "T12:00").getDay() + 6) % 7));
	const prompt =
		t(
			"Convierte mi plan de la semana del lunes ",
			"Convert my plan for the week starting Monday ",
		) +
		monday +
		t(
			" a JSON para LifeOS. Devuelve solo el objeto. Máximo 31 actividades, una por fecha y actividad. Usa la fecha real de cada día, duration en minutos y body para los ejercicios o pasos. Omite time si no hay hora. Tipos disponibles",
			" to LifeOS JSON. Return only the object. At most 31 activities, one per date and activity. Use each local date, duration in minutes and body for steps. Omit time if unknown. Types",
		) +
		" workout, task, event, study, habit, routine. " +
		JSON.stringify({
			activities: [
				{
					kind: "workout",
					date: monday,
					title: t("Ejemplo", "Example"),
					time: "17:00",
					duration: 30,
					body: "…",
				},
			],
		});
	async function copy() {
		try {
			await navigator.clipboard.writeText(prompt);
			setMessage(
				t(
					"Instrucciones copiadas. Pégalas junto a tu plan en ChatGPT.",
					"Copied. Paste alongside your plan in ChatGPT.",
				),
			);
		} catch {
			setMessage(prompt);
		}
	}
	return (
		<div className="importPlan">
			{privateMode ? (
				<details>
					<summary>{t("Conectar por MCP", "Connect via MCP")}</summary>
					<p>
						{t(
							"En ChatGPT web abre Plugins, pulsa + y añade un servidor MCP personalizado. Usa OAuth y autoriza tu cuenta de LifeOS. Puedes revocarlo en Configuración.",
							"In ChatGPT web open Plugins, use + to add a custom MCP server and choose OAuth. Authorize your LifeOS account. Revoke in Settings.",
						)}
					</p>
					<input
						readOnly
						aria-label="MCP URL"
						value={location.origin + "/mcp"}
						onFocus={(e) => e.target.select()}
					/>
				</details>
			) : (
				<p>
					{t(
						"Esta demo solo guarda datos en tu navegador. Para conectar MCP necesitas iniciar sesión.",
						"Demo data stays in this browser. Sign in to connect MCP.",
					)}
				</p>
			)}
			<h3>{t("Importar desde el móvil", "Import from your phone")}</h3>
			<button type="button" className="outline" onClick={copy}>
				<Copy size={16} />
				{t(
					"Copiar instrucciones para ChatGPT",
					"Copy instructions for ChatGPT",
				)}
			</button>
			<label>
				{t("Pega la respuesta de ChatGPT", "Paste ChatGPT’s response")}
				<textarea
					rows={4}
					maxLength={120000}
					placeholder='{"activities":[…]}'
					value={raw}
					onChange={(e) => {
						setRaw(e.target.value);
						setPreview(undefined);
						setMessage("");
					}}
				/>
			</label>
			{message && <p role="status">{message}</p>}
			{preview ? (
				<>
					<small>
						{preview.items.length}{" "}
						{t(preview.items.length === 1 ? "nueva" : "nuevas", "new")} ·{" "}
						{preview.duplicates}{" "}
						{preview.duplicates === 1
							? t("duplicada", "duplicate")
							: t("duplicadas", "duplicates")}
					</small>
					{preview.items.map((i) => (
						<div key={i.id}>
							<small>
								{i.date} {i.time} · {i.duration} min ·{" "}
								{t(nav[i.kind][1], nav[i.kind][2])}
							</small>
							<strong>{i.title}</strong>
							{i.body && <div>{i.body}</div>}
						</div>
					))}
					<button
						type="button"
						className="primary"
						disabled={!preview.items.length || busy}
						onClick={() => submit(preview.items)}
					>
						{t("Añadir al calendario", "Add to calendar")}
					</button>
				</>
			) : (
				<button
					type="button"
					className="primary"
					disabled={!raw.trim()}
					onClick={() => {
						try {
							setPreview(previewPlan(raw, items));
							setMessage("");
						} catch {
							setMessage(
								t(
									"Revisa el JSON, las fechas y las horas. Usa las instrucciones de arriba.",
									"Check JSON, dates and times. Use the instructions above.",
								),
							);
						}
					}}
				>
					{t("Revisar plan", "Review plan")}
				</button>
			)}
		</div>
	);
}
