import { useState, useMemo } from "react";
import {
	csvTable,
	csvItems,
	deduplicate,
	exportCSV,
	importICS,
	exportICS,
	markdown,
	fields,
	type Mapping,
	type Batch,
} from "../lib/transfer";
import { type Data, type Item } from "../lib/model";
import { nav, type Translate } from "../lib/navigation";
import { download } from "./ui";
const kinds = ["task", "event", "note", "money", "session"] as const;
export default function Transfer({
	data,
	t,
	submit,
}: {
	data: Data;
	t: Translate;
	submit: (v: Data) => Promise<boolean>;
}) {
	const [kind, choose] = useState<Item["kind"]>("task"),
		[csv, table] = useState<ReturnType<typeof csvTable>>(),
		[mapping, map] = useState<Mapping>({}),
		[parsed, preview] = useState<Batch>(),
		[message, notify] = useState(""),
		[reading, loading] = useState(false);
	const batch = useMemo(() => {
		const b = csv ? csvItems(csv.rows, mapping, kind) : parsed;
		return b ? deduplicate(data.items, b) : null;
	}, [data.items, kind, mapping, csv, parsed]);
	async function read(file: File) {
		loading(true);
		table(undefined);
		preview(undefined);
		notify("");
		try {
			if (file.size > 2000000) throw Error();
			const text = await file.text();
			if (/\.csv$/i.test(file.name)) {
				const parsed = csvTable(text);
				table(parsed);
				map(parsed.mapping);
			} else if (/\.ics$/i.test(file.name))
				preview(importICS(text, data.prefs.zone));
			else if (/\.md$/i.test(file.name))
				preview({ items: [markdown(text, file.name)], errors: [] });
			else throw Error();
		} catch {
			notify(
				t(
					"Archivo inválido o mayor de 2 MB.",
					"Invalid file or larger than 2 MB.",
				),
			);
		} finally {
			loading(false);
		}
	}
	return (
		<>
			<label>
				{t("Tipo para CSV", "CSV type")}
				<select
					value={kind}
					onChange={(e) => choose(e.target.value as Item["kind"])}
				>
					{kinds.map((k) => (
						<option key={k} value={k}>
							{t(nav[k][1], nav[k][2])}
						</option>
					))}
				</select>
			</label>
			<div className="row">
				<button
					type="button"
					className="text"
					onClick={() =>
						download(
							exportCSV(
								data.items.filter(
									(i) => i.kind === kind && i.state !== "trash",
								),
							),
							kind + ".csv",
						)
					}
				>
					{t("Exportar CSV", "Export CSV")}
				</button>
				<button
					type="button"
					className="text"
					onClick={() =>
						download(exportICS(data.items, data.prefs.zone), "lifeos.ics")
					}
				>
					{t("Exportar eventos ICS", "Export events ICS")}
				</button>
			</div>
			<p>
				{t(
					"CSV exporta campos básicos. Las cantidades se expresan en céntimos. Para conservar relaciones utiliza la copia JSON.",
					"CSV exports basic fields. Amounts use cents. Use JSON backup to preserve relationships.",
				)}
			</p>
			<label>
				{t("Importar CSV, Markdown o ICS", "Import CSV, Markdown or ICS")}
				<input
					disabled={reading}
					type="file"
					accept=".csv,.md,.ics"
					onChange={(e) => {
						const file = e.target.files?.[0];
						if (file) read(file);
						e.target.value = "";
					}}
				/>
			</label>
			{csv && (
				<>
					<h3>{t("Asignar columnas", "Map columns")}</h3>
					<div className="fields">
						{fields.map((field, j) => (
							<label key={field}>
								{t(
									[
										"Título",
										"Descripción",
										"Categoría",
										"Fecha",
										"Hora",
										"Minutos",
										"Prioridad",
										"Fecha límite",
										"Valor",
									][j],
									field,
								)}
								<select
									value={mapping[field] ?? -1}
									onChange={(e) =>
										map({ ...mapping, [field]: +e.target.value })
									}
								>
									<option value={-1}>—</option>
									{csv.headers.map((header, k) => (
										<option value={k} key={header + "-" + String(k)}>
											{header}
										</option>
									))}
								</select>
							</label>
						))}
					</div>
				</>
			)}
			{batch && (
				<>
					<h3>
						{t("Vista previa", "Preview")} · {batch.items.length}
					</h3>
					<p>
						{batch.duplicates} {t("duplicados omitidos", "duplicates skipped")}{" "}
						· {batch.errors.length} {t("errores", "errors")}
					</p>
					{batch.errors.length > 0 && (
						<p role="alert">
							{t("Filas o eventos incompatibles", "Unsupported rows or events")}{" "}
							· {batch.errors.slice(0, 30).join(", ")}
						</p>
					)}
					{batch.items.slice(0, 12).map((i) => (
						<p key={i.id}>
							{i.title} · {i.date} {i.time}{" "}
							{i.kind === "money" ? i.value + " ct" : ""}
						</p>
					))}
					<button
						className="primary"
						type="button"
						disabled={!batch.items.length}
						onClick={async () => {
							if (
								await submit({
									...data,
									items: [...batch.items, ...data.items],
								})
							) {
								notify(
									t("Registros importados", "Records imported") +
										" · " +
										batch.items.length,
								);
								table(undefined);
								preview(undefined);
							}
						}}
					>
						{t("Importar registros válidos", "Import valid records")}
					</button>
				</>
			)}
			{message && <p role="status">{message}</p>}
		</>
	);
}
