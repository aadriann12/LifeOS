import { useEffect, useRef, useState } from "react";
import { kinds, type Item } from "../lib/model";
import { parse } from "../lib/capture";
import { nav, type Translate } from "../lib/navigation";
import { Trash2, Copy, ArrowRight, Download } from "lucide-react";
import { download } from "./ui";
import dynamic from "next/dynamic";
const Note = dynamic(() => import("./note"), { loading: () => <progress /> });
export function Editor({
	initial,
	items,
	t,
	today,
	apply,
	autosave,
	convert,
	submit,
}: {
	initial: Item;
	items: Item[];
	t: Translate;
	today: string;
	autosave: (i: Item) => Promise<boolean>;
	convert: (i: Item, text: string) => void;
	apply: (i: Item) => void;
	submit: (i: Item) => void;
}) {
	const [i, set] = useState(initial),
		[raw, type] = useState(initial.title),
		[preview, interpret] = useState(false);
	const stored = items.find((x) => x.id === initial.id);
	const editing = !!stored;
	const related = items.filter((x) => x.parent === i.id && x.state !== "trash");
	const saveRef = useRef(autosave);
	const [status, notify] = useState("");
	useEffect(() => {
		saveRef.current = autosave;
	}, [autosave]);
	useEffect(() => {
		if (
			i.kind !== "note" ||
			!i.title.trim() ||
			i.state === "trash" ||
			!stored ||
			stored.kind !== "note" ||
			(stored.title === i.title && stored.body === i.body)
		)
			return;
		let active = true;
		notify(t("Cambios pendientes", "Pending changes"));
		const handle = setTimeout(async () => {
			const ok = await saveRef.current(i);
			if (active)
				notify(ok ? t("Guardado", "Saved") : t("Sin guardar", "Unsaved"));
		}, 1300);
		return () => {
			active = false;
			clearTimeout(handle);
		};
	}, [i, stored, t]);
	const patch = (props: Partial<Item>) => set({ ...i, ...props });
	const task = i.kind === "task",
		money = i.kind === "money",
		goal = i.kind === "goal";
	const timed = [
		"task",
		"event",
		"habit",
		"routine",
		"workout",
		"study",
		"session",
	].includes(i.kind);
	const field = (
		key:
			| "place"
			| "date"
			| "due"
			| "time"
			| "label"
			| "duration"
			| "value"
			| "target",
		label: string,
		kind = "text",
	) => (
		<label>
			{label}
			<input
				type={kind}
				min={
					kind === "number" && !money ? (key === "value" ? 0 : 1) : undefined
				}
				max={key === "duration" ? 1440 : undefined}
				required={
					(kind === "number" && key !== "target") ||
					((i.kind === "event" ||
						i.kind === "habit" ||
						!!i.time ||
						i.repeat !== "none") &&
						key === "date")
				}
				value={i[key] || (key === "value" ? 0 : "")}
				onChange={(e) =>
					patch({
						[key]: kind === "number" ? Number(e.target.value) : e.target.value,
					})
				}
			/>
		</label>
	);
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				submit({
					...i,
					state:
						initial.kind === "idea" && i.kind !== "idea" ? "open" : i.state,
				});
			}}
		>
			<select
				aria-label={t("Tipo", "Type")}
				value={i.kind}
				onChange={(e) => patch({ kind: e.target.value as Item["kind"] })}
			>
				{kinds.map((k) => (
					<option key={k} value={k}>
						{t(nav[k][1], nav[k][2])}
					</option>
				))}
			</select>
			<label>
				{t("Título", "Title")}
				<input
					required
					maxLength={240}
					onBlur={() => {
						if (!editing && task && raw) {
							interpret(true);
							type(i.title);
						}
					}}
					placeholder={t("Ej. Leer mañana a las 18:00", "Read tomorrow 18:00")}
					value={raw}
					onChange={(e) => {
						const s = e.target.value;
						type(s);
						if (!editing && task && !preview)
							set({ ...initial, kind: i.kind, ...parse(s, today) });
						else patch({ title: s });
					}}
				/>
			</label>
			{!editing && task && raw && (
				<small>
					↳ {i.title} · {i.date} {i.time} · {i.duration} min
				</small>
			)}
			<div className="fields">
				{!["note", "idea", "area", "template"].includes(i.kind) &&
					field("date", t("Fecha", "Date"), "date")}
				{timed && field("time", t("Hora", "Time"), "time")}
				{timed && field("duration", t("Minutos", "Minutes"), "number")}
				{(task || goal || i.kind === "project") &&
					field("due", t("Fecha límite", "Due date"), "date")}
				{task && (
					<label>
						{t("Prioridad", "Priority")}
						<select
							value={i.priority}
							onChange={(e) => patch({ priority: +e.target.value })}
						>
							{[
								t("Ninguna", "None"),
								t("Baja", "Low"),
								t("Media", "Medium"),
								t("Alta", "High"),
								t("Urgente", "Urgent"),
							].map((s, j) => (
								<option value={j} key={s}>
									{s}
								</option>
							))}
						</select>
					</label>
				)}
				{timed && (
					<label>
						{t("Repetir", "Repeat")}
						<select
							value={i.repeat}
							onChange={(e) =>
								patch({ repeat: e.target.value as Item["repeat"] })
							}
						>
							{["none", "daily", "weekly", "monthly", "last"].map((k, j) => (
								<option value={k} key={k}>
									{t(
										["Nunca", "Cada día", "Semanal", "Mensual", "Fin de mes"][
											j
										],
										k,
									)}
								</option>
							))}
						</select>
					</label>
				)}
				{task && (
					<>
						<label>
							{t("Energía necesaria", "Energy needed")}
							<select
								value={i.energy}
								onChange={(e) => patch({ energy: +e.target.value })}
							>
								{[1, 2, 3].map((n) => (
									<option key={n}>{n}</option>
								))}
							</select>
						</label>
						{field("place", t("Lugar", "Place"))}
					</>
				)}
				{field("label", t("Categoría", "Category"))}
				{goal && field("target", t("Meta", "Target"), "number")}
				{(money || goal) &&
					field(
						"value",
						money ? t("Céntimos (+/−)", "Cents (+/−)") : t("Actual", "Current"),
						"number",
					)}
				<label>
					{t("Estado", "Status")}
					<select
						value={i.state}
						onChange={(e) => patch({ state: e.target.value as Item["state"] })}
					>
						{["open", "doing", "done", "paused", "inbox", "trash"].map(
							(s, j) => (
								<option key={s} value={s}>
									{t(
										[
											"Pendiente",
											"En progreso",
											"Completada",
											"Pausada",
											"Bandeja",
											"Papelera",
										][j],
										s,
									)}
								</option>
							),
						)}
					</select>
				</label>
				{(
					["parent", ...(task ? ["depends"] : [])] as ("parent" | "depends")[]
				).map((key) => (
					<label key={key}>
						{key === "parent"
							? t("Vincular a", "Link to")
							: t("Depende de", "Depends on")}
						<select
							value={i[key]}
							onChange={(e) => patch({ [key]: e.target.value })}
						>
							<option value="">—</option>
							{items
								.filter(
									(x) =>
										x.id !== i.id &&
										x.state !== "trash" &&
										(key === "parent" || x.kind === "task"),
								)
								.map((x) => (
									<option key={x.id} value={x.id}>
										{x.title}
									</option>
								))}
						</select>
					</label>
				))}
			</div>
			{i.kind === "note" ? (
				<>
					<Note
						i={i}
						t={t}
						patch={patch}
						convert={(text) => convert(i, text)}
					/>
					<small role="status">{status}</small>
				</>
			) : (
				<label>
					{i.kind === "routine"
						? t("Un paso por línea", "One step per line")
						: t("Descripción", "Description")}
					<textarea
						rows={3}
						value={i.body}
						onChange={(e) => patch({ body: e.target.value })}
					/>
				</label>
			)}
			{!!related.length && (
				<details>
					<summary>
						{t("Referencias", "References")} · {related.length}
					</summary>
					{related.map((x) => (
						<p key={x.id}>{x.title}</p>
					))}
				</details>
			)}
			{!!stored?.versions?.length && (
				<details>
					<summary>
						{t("Historial", "History")} · {stored.versions.length}
					</summary>
					{stored.versions.map((v) => (
						<div key={v.at}>
							<p>
								{new Date(v.at).toLocaleString()} · {v.title}
							</p>
							<small>{v.body.slice(0, 120)}</small>
							<button
								type="button"
								className="text"
								onClick={() => {
									patch({
										title: v.title,
										body: v.body,
										date: v.date,
										time: v.time,
										value: v.value,
									});
									type(v.title);
								}}
							>
								{t("Recuperar contenido", "Recover content")}
							</button>
						</div>
					))}
				</details>
			)}
			{i.kind === "template" && i.body.trim() && (
				<button type="button" className="outline" onClick={() => apply(i)}>
					{t("Crear una tarea por línea", "Create a task per line")}
				</button>
			)}
			<div className="row">
				{editing && (
					<>
						<button
							type="button"
							title={t("Papelera", "Trash")}
							onClick={() =>
								submit({ ...i, state: i.state === "trash" ? "open" : "trash" })
							}
						>
							<Trash2 />
						</button>
						<button
							type="button"
							title={t("Duplicar", "Duplicate")}
							onClick={() =>
								submit({ ...i, id: crypto.randomUUID(), created: Date.now() })
							}
						>
							<Copy />
						</button>
						{task && (
							<button
								type="button"
								title={t("Mañana", "Tomorrow")}
								onClick={() => submit({ ...i, date: shift(today, 1) })}
							>
								<ArrowRight />
							</button>
						)}
						<button
							type="button"
							title="Export"
							onClick={() =>
								download("# " + i.title + "\n\n" + i.body, "lifeos.md")
							}
						>
							<Download />
						</button>
					</>
				)}
				<button
					type="submit"
					className="primary push"
					disabled={!i.title.trim()}
				>
					{t("Guardar", "Save")}
				</button>
			</div>
		</form>
	);
}
import { shift } from "../lib/model";
