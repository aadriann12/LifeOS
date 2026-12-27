import { Fragment, useState, type ReactNode } from "react";
import { ArrowUp, ArrowDown, RotateCcw, Trash2 } from "lucide-react";
import { defaultLayout, type Widget, type Layout } from "../lib/layouts";
import { nav, type Translate } from "../lib/navigation";
import type { Data } from "../lib/model";

function label(id: Widget, t: Translate) {
	if (id === "due") return t("Vencimientos", "Deadlines");
	if (id === "next") return t("Próxima acción", "Next action");
	if (id === "summary") return t("Últimos 7 días", "Last 7 days");
	return t(nav[id][1], nav[id][2]);
}
export function Dashboard({
	prefs,
	cards,
	configure,
	t,
}: {
	prefs: Data["prefs"];
	cards: Record<Widget, ReactNode>;
	configure: () => void;
	t: Translate;
}) {
	const slots = prefs.layouts[0].slots.filter(
		(s) => !prefs.hidden.includes(s.id),
	);
	function column(pos: string) {
		return slots
			.filter((s) => s.position === pos)
			.map((s) => <Fragment key={s.id}>{cards[s.id]}</Fragment>);
	}
	const left = column("left"),
		right = column("right");
	return (
		<>
			{prefs.simple ? (
				<div className="dashboard">
					<div>
						{cards.next}
						{cards.task}
					</div>
					<div>{cards.calendar}</div>
				</div>
			) : (
				<>
					{column("wide")}
					<div className={left.length && right.length ? "dashboard" : ""}>
						<div>{left}</div>
						<div>{right}</div>
					</div>
				</>
			)}
			<button type="button" className="outline" onClick={configure}>
				{t("Personalizar panel", "Customize dashboard")}
			</button>
		</>
	);
}
export function LayoutEditor({
	prefs,
	t,
	submit,
}: {
	prefs: Data["prefs"];
	t: Translate;
	submit: (v: Data["prefs"]) => void;
}) {
	const [layouts, set] = useState(prefs.layouts),
		[simple, simplify] = useState(prefs.simple);
	const [current, ...rest] = layouts;
	const { slots } = current;
	const change = (v: Partial<Layout>) => set([{ ...current, ...v }, ...rest]);
	function move(index: number, offset: number) {
		const result = slots.slice();
		result.splice(index + offset, 0, ...result.splice(index, 1));
		change({ slots: result });
	}
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				submit({ ...prefs, simple, layouts });
			}}
		>
			<label className="row">
				<input
					type="checkbox"
					checked={simple}
					onChange={() => simplify(!simple)}
				/>
				{t("Panel simple", "Simple dashboard")}
			</label>
			<div className="fields">
				<label>
					{t("Distribución activa", "Active layout")}
					<select
						value={0}
						onChange={(e) => {
							const index = +e.target.value;
							set([layouts[index], ...layouts.filter((_, j) => j !== index)]);
						}}
					>
						{layouts.map((x, j) => (
							<option value={j} key={x.id}>
								{x.name}
							</option>
						))}
					</select>
				</label>
				<label>
					{t("Nombre", "Name")}
					<input
						maxLength={45}
						value={current.name}
						required
						onChange={(e) => change({ name: e.target.value })}
					/>
				</label>
			</div>
			<div className="row">
				<button
					type="button"
					className="text"
					disabled={layouts.length >= 12 || !current.name.trim()}
					onClick={() =>
						set([
							{
								...current,
								id: crypto.randomUUID(),
								name: t("Copia ", "Copy ") + layouts.length,
							},
							...layouts,
						])
					}
				>
					{t("Duplicar", "Duplicate")}
				</button>
				<button
					type="button"
					title={t("Restaurar", "Reset")}
					onClick={() => change({ slots: defaultLayout.slots })}
				>
					<RotateCcw />
				</button>
				<button
					type="button"
					disabled={!rest.length}
					title={t("Eliminar", "Delete")}
					onClick={() => set(rest)}
				>
					<Trash2 />
				</button>
			</div>
			{!simple &&
				slots.map(({ id, position }, j) => (
					<div className="placement" key={id}>
						<span>{label(id, t)}</span>
						<select
							aria-label={label(id, t)}
							value={position}
							onChange={(e) =>
								change({
									slots: slots.map((s) =>
										s.id === id
											? { ...s, position: e.target.value as typeof position }
											: s,
									),
								})
							}
						>
							{(["left", "right", "wide", "hidden"] as const).map((v, n) => (
								<option key={v} value={v}>
									{t(["Principal", "Lateral", "Ancho", "Oculto"][n], v)}
								</option>
							))}
						</select>
						<button
							type="button"
							title={t("Subir ", "Move up ") + label(id, t)}
							disabled={!j}
							onClick={() => move(j, -1)}
						>
							<ArrowUp />
						</button>
						<button
							type="button"
							title={t("Bajar ", "Move down ") + label(id, t)}
							disabled={j === slots.length - 1}
							onClick={() => move(j, 1)}
						>
							<ArrowDown />
						</button>
					</div>
				))}
			<button
				type="submit"
				className="primary"
				disabled={layouts.some((x) => !x.name.trim())}
			>
				{t("Guardar", "Save")}
			</button>
		</form>
	);
}
