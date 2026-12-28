import { useState, type ReactNode } from "react";
import { Check, Trash2, ArrowRight, Plus, Save } from "lucide-react";
import { type Data, type Item, occurs, pending, shift } from "../lib/model";
import type { Translate } from "../lib/navigation";

type Saved = Data["prefs"]["views"][number];
const initial: Saved = { name: "", mode: 0, filter: 0, query: "" };
export function TaskViews({
	data,
	t,
	today,
	rows,
	save,
	edit,
}: {
	data: Data;
	t: Translate;
	today: string;
	rows: (i: Item[]) => ReactNode;
	save: (next: Data) => Promise<boolean>;
	edit: (i: Item) => void;
}) {
	const [view, set] = useState(initial),
		[selection, pick] = useState<string[]>([]),
		[limit, more] = useState(50);
	const { prefs, items } = data;
	const { views } = prefs;
	const { mode, filter, query } = view;
	function change(patch: Partial<Saved>) {
		set({ ...view, ...patch });
		pick([]);
		more(50);
	}
	const week = shift(today, 6);
	const tasks = items.filter(
		(i) => i.kind === "task" && i.state !== "inbox" && i.state !== "trash",
	);
	const list = tasks.filter(
		(i) =>
			(!query ||
				[i.title, i.body, i.label]
					.join(" ")
					.toLowerCase()
					.includes(query.toLowerCase())) &&
			[
				true,
				occurs(i, today),
				!!i.date && i.date >= today && i.date <= week,
				!!i.due && i.due < today && pending(i),
				!i.date,
				i.state === "done",
				pending(i),
				i.state === "paused",
			][filter],
	);
	async function patch(ids: string[], values: Partial<Item>) {
		const chosen = new Set(ids);
		if (
			await save({
				...data,
				items: items.map((x) =>
					chosen.has(x.id) && x.kind === "task" ? { ...x, ...values } : x,
				),
			})
		)
			pick([]);
	}
	async function remember(next: Saved[]) {
		if (await save({ ...data, prefs: { ...prefs, views: next } }))
			change({ name: "" });
	}
	return (
		<>
			<header className="taskFilters">
				<select
					aria-label={t("Vista", "View")}
					value={mode}
					onChange={(e) => change({ mode: +e.target.value })}
				>
					{["Lista", "Kanban", "Tabla", "Línea temporal", "Eisenhower"].map(
						(es, j) => (
							<option key={es} value={j}>
								{t(
									es,
									["List", "Kanban", "Table", "Timeline", "Eisenhower"][j],
								)}
							</option>
						),
					)}
				</select>
				<select
					aria-label={t("Filtro", "Filter")}
					value={filter}
					onChange={(e) => change({ filter: +e.target.value })}
				>
					{[
						"Todas",
						"Hoy",
						"7 días",
						"Vencidas",
						"Sin fecha",
						"Completadas",
						"Pendientes",
						"Pausadas",
					].map((es, j) => (
						<option key={es} value={j}>
							{t(
								es,
								[
									"All",
									"Today",
									"7 days",
									"Overdue",
									"Undated",
									"Completed",
									"Pending",
									"Paused",
								][j],
							)}
						</option>
					))}
				</select>
				<input
					type="search"
					aria-label={t("Buscar tareas", "Search tasks")}
					value={query}
					placeholder={t("Título o categoría", "Title or category")}
					onChange={(e) => change({ query: e.target.value })}
				/>
			</header>
			<details>
				<summary>
					{t("Vistas guardadas", "Saved views")} · {views.length}
				</summary>
				{views.map((v) => (
					<div key={v.name} className="row">
						<button type="button" className="text" onClick={() => change(v)}>
							{v.name}
						</button>
						<button
							type="button"
							title={t("Eliminar vista", "Delete view")}
							onClick={() => remember(views.filter((x) => x.name !== v.name))}
						>
							<Trash2 />
						</button>
					</div>
				))}
				<form
					onSubmit={(e) => {
						e.preventDefault();
						if (view.name.trim())
							remember([
								...views.filter((v) => v.name !== view.name.trim()),
								{ ...view, name: view.name.trim() },
							]);
					}}
				>
					<label>
						{t("Nombre de la vista", "View name")}
						<input
							maxLength={70}
							value={view.name}
							onChange={(e) => set({ ...view, name: e.target.value })}
						/>
					</label>
					<button
						type="submit"
						className="outline"
						disabled={!view.name.trim()}
					>
						<Plus />
						{t("Guardar vista", "Save view")}
					</button>
				</form>
			</details>
			{mode === 0 && rows(list)}
			{mode === 1 && (
				<div className="board">
					{(["open", "doing", "done", "paused"] as const).map((state, j) => (
						<section
							aria-label={state}
							key={state}
							onDragOver={(e) => e.preventDefault()}
							onDrop={(e) => {
								const id = e.dataTransfer.getData("text/plain");
								if (list.some((i) => i.id === id)) patch([id], { state });
							}}
						>
							<h3>
								{t(
									["Pendiente", "En progreso", "Completada", "Pausada"][j],
									state,
								)}
							</h3>
							{rows(list.filter((i) => i.state === state))}
						</section>
					))}
				</div>
			)}
			{mode === 2 && (
				<>
					<div className="row">
						<label className="row">
							<input
								type="checkbox"
								checked={!!list.length && selection.length === list.length}
								onChange={(e) =>
									pick(e.target.checked ? list.map((i) => i.id) : [])
								}
							/>
							{selection.length} / {list.length}
						</label>
						{!!selection.length && (
							<>
								<button
									type="button"
									title={t("Completar selección", "Complete selection")}
									onClick={() => patch(selection, { state: "done" })}
								>
									<Check />
								</button>
								<button
									type="button"
									title={t("Posponer selección", "Defer selection")}
									onClick={() =>
										patch(selection, { date: shift(today, 1), time: "" })
									}
								>
									<ArrowRight />
								</button>
								<button
									type="button"
									title={t("Eliminar selección", "Trash selection")}
									onClick={() => patch(selection, { state: "trash" })}
								>
									<Trash2 />
								</button>
							</>
						)}
					</div>
					{list.slice(0, limit).map((i) => (
						<form
							className="editRow"
							key={i.id + i.title + i.date}
							onSubmit={(e) => {
								e.preventDefault();
								const fields = new FormData(e.currentTarget);
								const title = String(fields.get("title")).trim();
								if (title)
									patch([i.id], { title, date: String(fields.get("date")) });
							}}
						>
							<input
								type="checkbox"
								aria-label={t("Seleccionar ", "Select ") + i.title}
								checked={selection.includes(i.id)}
								onChange={(e) =>
									pick(
										e.target.checked
											? [...selection, i.id]
											: selection.filter((x) => x !== i.id),
									)
								}
							/>
							<input
								name="title"
								aria-label={t("Título", "Title")}
								defaultValue={i.title}
								required
								maxLength={240}
							/>
							<input
								name="date"
								aria-label={t("Fecha", "Date")}
								type="date"
								required={!!i.time || i.repeat !== "none"}
								defaultValue={i.date}
							/>
							<button type="submit" title={t("Guardar fila", "Save row")}>
								<Save />
							</button>
						</form>
					))}
					{list.length > limit && (
						<button type="button" onClick={() => more(limit + 50)}>
							{t("Más", "More")}
						</button>
					)}
				</>
			)}
			{mode === 3 && (
				<>
					{list
						.slice()
						.sort(
							(a, b) =>
								(a.date || "9999").localeCompare(b.date || "9999") ||
								a.time.localeCompare(b.time),
						)
						.slice(0, limit)
						.map((i) => (
							<button
								type="button"
								className="ordered"
								key={i.id}
								onClick={() => edit(i)}
							>
								<small>
									{i.date || "—"} {i.time}
								</small>
								{i.title} · {i.duration} min
							</button>
						))}
					{list.length > limit && (
						<button type="button" onClick={() => more(limit + 50)}>
							{t("Más", "More")}
						</button>
					)}
				</>
			)}
			{mode === 4 && (
				<>
					<small>
						{t(
							"Urgente si vence hoy o antes, o tiene prioridad urgente. Importante desde prioridad alta.",
							"Urgent when due by today or marked urgent. Important from high priority.",
						)}
					</small>
					<div className="modules">
						{["Hacer", "Planificar", "Delegar", "Revisar"].map((es, j) => (
							<section key={es}>
								<h3>{t(es, ["Do", "Schedule", "Delegate", "Review"][j])}</h3>
								{rows(
									list.filter(
										(i) =>
											pending(i) &&
											Number(!((i.due && i.due <= today) || i.priority === 4)) +
												2 * Number(i.priority < 3) ===
												j,
									),
								)}
							</section>
						))}
					</div>
				</>
			)}
		</>
	);
}
