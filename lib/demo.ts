import { make, settings, localDay, shift, type Item } from "./model";
export function demo() {
	const prefs = settings.parse({
		name: "Alex",
		zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		ready: true,
	});
	const date = localDay(prefs.zone);
	const tasks = [
		"Preparar presentación del proyecto",
		"Revisar el presupuesto mensual",
		"Estudiar inglés",
		"Comprar fruta y verduras",
		"Responder correos pendientes",
		"Ordenar el escritorio",
		"Planificar la semana",
	].map((title, j) =>
		make("task", title, {
			date,
			label: [
				"Trabajo",
				"Personal",
				"Estudios",
				"Personal",
				"Trabajo",
				"Personal",
				"Trabajo",
			][j],
			priority: [3, 2, 2, 1, 1, 1, 2][j],
			duration: [60, 30, 45, 20, 15, 10, 20][j],
			state: j >= 4 ? "done" : "open",
		}),
	);
	const events = [
		"Reunión de equipo",
		"Bloque de enfoque",
		"Almuerzo",
		"Entrenamiento",
		"Tiempo de lectura",
	].map((title, j) =>
		make(j === 3 ? "workout" : "event", title, {
			body:
				j === 3
					? "Movilidad · 10 min\nCircuito de fuerza · 40 min\nVuelta a la calma · 10 min"
					: "",
			date,
			time: ["09:00", "10:30", "13:00", "17:00", "20:30"][j],
			duration: [45, 90, 60, 60, 30][j],
			label: ["Trabajo", "Estudios", "Personal", "Salud", "Personal"][j],
		}),
	);
	const habits = ["Beber agua", "Leer 20 minutos", "Meditar", "Caminar"].map(
		(title, j) =>
			make("habit", title, {
				date: shift(date, -20),
				repeat: "daily",
				logs: Array.from({ length: 14 }, (_, k) => k)
					.filter((k) => (k === 0 ? j < 2 : (k + j * 3) % 5 !== 0))
					.map((k) => shift(date, -k)),
			}),
	);
	const items: Item[] = [
		...tasks,
		...events,
		make("workout", "Paseo al aire libre", {
			date: shift(date, 1),
			time: "08:30",
			duration: 30,
		}),
		make("workout", "Movilidad", {
			date: shift(date, -1),
			time: "18:00",
			duration: 20,
			state: "done",
		}),
		...habits,
		make("goal", "Leer 24 libros", { target: 24, value: 9 }),
		make("project", "Renovar el portfolio"),
		make("idea", "Ideas para la próxima escapada"),
		make("idea", "Buscar un curso de fotografía"),
		make("note", "Lista de lectura", {
			body: "## Próximos libros\n- Ciencia\n- Viajes",
		}),
	];
	return { prefs, items };
}
