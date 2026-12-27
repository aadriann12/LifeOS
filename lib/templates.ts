import { make } from "./model";
import type { Translate } from "./navigation";
const presets = [
	[
		"Inicio del día|Mirar la agenda|Elegir tres prioridades|Reservar descansos",
		"Start the day|Check calendar|Choose three priorities|Block breaks",
	],
	[
		"Cierre del día|Revisar pendientes|Anotar un logro|Preparar mañana",
		"Close the day|Review tasks|Record a win|Prepare tomorrow",
	],
	[
		"Revisión semanal|Revisar avances|Identificar obstáculos|Ajustar objetivos",
		"Weekly review|Review progress|Identify blockers|Adjust goals",
	],
	[
		"Plan mensual|Revisar el mes anterior|Elegir un hito|Fijar fechas",
		"Month plan|Review past month|Choose a milestone|Set dates",
	],
	[
		"Nuevo proyecto|Definir alcance|Estimar tareas|Programar revisión",
		"New project|Set scope|Estimate work|Schedule review",
	],
	[
		"Entrega|Validar requisitos|Probar resultado|Enviar entrega",
		"Delivery|Validate requirements|Test result|Deliver",
	],
	[
		"Clase|Leer material|Tomar notas|Preparar preguntas",
		"Class|Read material|Take notes|Prepare questions",
	],
	[
		"Examen|Dividir temario|Hacer simulacro|Repasar errores",
		"Exam|Split syllabus|Take mock exam|Review mistakes",
	],
	[
		"Trabajo escrito|Buscar fuentes|Redactar borrador|Revisar citas",
		"Paper|Find sources|Write draft|Review citations",
	],
	[
		"Reunión|Preparar agenda|Registrar acuerdos|Asignar acciones",
		"Meeting|Set agenda|Record decisions|Assign actions",
	],
	[
		"Idioma|Escuchar audio|Revisar vocabulario|Practicar conversación",
		"Language|Listen to audio|Review vocabulary|Practice speaking",
	],
	[
		"Libro|Elegir capítulo|Leer|Resumir ideas",
		"Book|Pick chapter|Read|Summarize ideas",
	],
	[
		"Rutina nocturna|Ordenar escritorio|Preparar ropa|Desconectar pantallas",
		"Evening routine|Clear desk|Prepare clothes|Turn off screens",
	],
	[
		"Paseo|Elegir ruta|Preparar agua|Anotar duración",
		"Walk|Choose route|Pack water|Log time",
	],
	[
		"Entrenamiento|Preparar equipo|Revisar horario|Registrar sesión",
		"Workout|Pack gear|Check schedule|Record session",
	],
	[
		"Reflexión|Anotar avances|Identificar aprendizaje|Elegir siguiente paso",
		"Reflection|Record progress|Identify learning|Choose next step",
	],
	[
		"Compra|Revisar despensa|Planificar menú|Crear lista",
		"Groceries|Check pantry|Plan meals|Write list",
	],
	[
		"Limpieza|Ordenar superficies|Limpiar cocina|Reponer productos",
		"Cleaning|Clear surfaces|Clean kitchen|Restock supplies",
	],
	[
		"Viaje|Revisar documentos|Reservar transporte|Preparar equipaje",
		"Travel|Check documents|Book transport|Pack bags",
	],
	[
		"Mudanza|Clasificar objetos|Etiquetar cajas|Actualizar dirección",
		"Move|Sort items|Label boxes|Update address",
	],
	[
		"Ahorro|Definir meta|Revisar gastos|Registrar saldo",
		"Savings|Set target|Review expenses|Record balance",
	],
	[
		"Presupuesto|Sumar ingresos|Revisar pagos|Ajustar límites",
		"Budget|Add income|Review payments|Adjust limits",
	],
	[
		"Artículo|Crear esquema|Redactar texto|Editar y publicar",
		"Article|Outline|Write|Edit and publish",
	],
	["Vídeo|Escribir guion|Grabar|Editar", "Video|Write script|Film|Edit"],
	[
		"Portfolio|Seleccionar proyectos|Escribir casos|Comprobar enlaces",
		"Portfolio|Select work|Write cases|Check links",
	],
];
export function templates(t: Translate) {
	return presets.map(([es, en]) => {
		const [title, ...lines] = t(es, en).split("|");
		return make("template", title, { body: lines.join("\n") });
	});
}
