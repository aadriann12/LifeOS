import { shift, type Item } from "./model";
import { lastDayOfMonth, format, addMonths } from "date-fns";
export function parse(text: string, today: string) {
	const out: Partial<Item> = {};
	let title = text
		.replace(/(?:a las )?\b([01]?\d|2[0-3]):([0-5]\d)/i, (_, h, m) => {
			out.time = h.padStart(2, "0") + ":" + m;
			return "";
		})
		.replace(/(?:durante )?(\d+) *(?:minutos|min|minutes)\b/i, (_, n) => {
			out.duration = +n;
			return "";
		})
		.replace(/prioridad (alta|media|baja|urgente)/i, (_, p) => {
			out.priority = ["", "baja", "media", "alta", "urgente"].indexOf(
				p.toLowerCase(),
			);
			return "";
		})
		.replace(/#(\S+)/, (_, s) => {
			out.label = s;
			return "";
		})
		.replace(/\b(hoy|mañana|today|tomorrow)\b/i, (_, s) => {
			out.date = shift(today, /hoy|today/i.test(s) ? 0 : 1);
			return "";
		})
		.replace(
			/(todos los |el )?(lunes|martes|miércoles|jueves|viernes|sábado|domingo)/i,
			(_, prefix, d) => {
				const index = "domingo lunes martes miércoles jueves viernes sábado"
					.split(" ")
					.indexOf(d.toLowerCase());
				out.date = shift(
					today,
					(index - new Date(today + "T12:00").getDay() + 7) % 7,
				);
				if (prefix?.trim().toLowerCase() === "todos los") out.repeat = "weekly";
				return "";
			},
		)
		.replace(/cada noche/i, () => {
			out.repeat = "daily";
			out.date = today;
			return "";
		})
		.replace(/el último día de cada mes/i, () => {
			out.repeat = "last";
			out.date = format(
				lastDayOfMonth(new Date(today + "T12:00")),
				"yyyy-MM-dd",
			);
			return "";
		})
		.replace(/el día (\d{1,2})\b/i, (match, n) => {
			let date = new Date(today + "T12:00");
			if (+n < date.getDate()) date = addMonths(date, 1);
			date.setDate(+n);
			if (date.getDate() !== +n) return match;
			out.date = format(date, "yyyy-MM-dd");
			return "";
		});
	title = title.replace(/\s+/g, " ").trim();
	return { ...out, title };
}
