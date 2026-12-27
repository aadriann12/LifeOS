import { useRef, useState } from "react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import {
	Bold,
	Heading2,
	Italic,
	List,
	Code,
	SquareCheck,
	Printer,
} from "lucide-react";
import type { Item } from "../lib/model";
import type { Translate } from "../lib/navigation";

export default function Note({
	i,
	patch,
	t,
	convert,
}: {
	i: Item;
	patch: (v: Partial<Item>) => void;
	t: Translate;
	convert: (text: string) => void;
}) {
	const ref = useRef<HTMLTextAreaElement>(null);
	const [preview, toggle] = useState(false),
		[issue, warn] = useState("");
	function style(prefix: string, suffix: string) {
		const input = ref.current;
		if (!input) return;
		const { selectionStart: start, selectionEnd: end } = input;
		const value = input.value;
		patch({
			body:
				value.slice(0, start) +
				prefix +
				value.slice(start, end) +
				suffix +
				value.slice(end),
		});
		requestAnimationFrame(() => {
			input.focus();
			input.setSelectionRange(start + prefix.length, end + prefix.length);
		});
	}
	const tools = [
		[Heading2, t("Encabezado", "Heading"), "## ", ""],
		[Bold, t("Negrita", "Bold"), "**", "**"],
		[Italic, t("Cursiva", "Italic"), "*", "*"],
		[List, t("Lista", "List"), "- ", ""],
		[SquareCheck, t("Casilla", "Checkbox"), "- [ ] ", ""],
		[Code, t("Código", "Code"), "\u0060", "\u0060"],
	] as const;
	return (
		<>
			<div className="row tools">
				{!preview &&
					tools.map(([Icon, label, before, after]) => (
						<button
							type="button"
							key={label}
							title={label}
							onClick={() => style(before, after)}
						>
							<Icon />
						</button>
					))}
				<button type="button" className="text" onClick={() => toggle(!preview)}>
					{preview ? t("Editar", "Edit") : t("Vista previa", "Preview")}
				</button>
				{preview && (
					<button
						type="button"
						title={t("Imprimir o guardar PDF", "Print or save PDF")}
						onClick={() => window.print()}
					>
						<Printer />
					</button>
				)}
			</div>
			{preview ? (
				<div className="paper">
					<h2>{i.title}</h2>
					<Markdown
						skipHtml
						remarkPlugins={[gfm]}
						components={{
							img: ({ alt }) => <span>{alt}</span>,
							a: ({ href, children }) =>
								href && /^https?:\/\//i.test(href) ? (
									<a href={href} target="_blank" rel="noopener noreferrer">
										{children}
									</a>
								) : (
									<span>{children}</span>
								),
						}}
					>
						{i.body}
					</Markdown>
				</div>
			) : (
				<>
					<label>
						Markdown
						<textarea
							ref={ref}
							value={i.body}
							rows={10}
							maxLength={50000}
							onChange={(e) => patch({ body: e.target.value })}
						/>
					</label>
					<button
						type="button"
						className="text"
						disabled={!i.title.trim()}
						onClick={() => {
							const el = ref.current;
							if (!el) return;
							const selected = el.value
								.slice(el.selectionStart, el.selectionEnd)
								.trim();
							if (!selected || selected.length > 240) {
								warn(
									t(
										"Selecciona entre 1 y 240 caracteres.",
										"Select between 1 and 240 characters.",
									),
								);
								el.focus();
								return;
							}
							convert(selected);
						}}
					>
						{t("Crear tarea con la selección", "Create task from selection")}
					</button>
					{issue && <small role="alert">{issue}</small>}
				</>
			)}
		</>
	);
}
