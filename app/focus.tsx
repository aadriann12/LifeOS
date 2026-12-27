import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Check, Maximize2 } from "lucide-react";
import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { elapsed, make, type Item } from "../lib/model";
import type { Translate } from "../lib/navigation";
import { z } from "zod";
const timerSchema = z.object({
	start: z.number().nonnegative().default(0),
	spent: z.number().nonnegative().default(0),
	length: z.number().int().min(0).max(1440).default(25),
	first: z.number().nonnegative().default(0),
	parent: z.string().default(""),
	interruptions: z.number().int().nonnegative().default(0),
});
const empty = timerSchema.parse({});
function read(storage: string, initial: string) {
	try {
		return timerSchema.parse(
			JSON.parse(localStorage.getItem(storage) || "null") ?? {
				parent: initial,
			},
		);
	} catch {
		return empty;
	}
}
export function Focus({
	t,
	storage,
	record,
	items,
	zone,
	expanded,
	initial,
}: {
	t: Translate;
	storage: string;
	record: (x: Item) => Promise<boolean>;
	items: Item[];
	zone: string;
	expanded: boolean;
	initial: string;
}) {
	const [timer, set] = useState(() => read(storage, initial)),
		[now, tick] = useState(Date.now),
		[issue, warn] = useState(false);
	const panel = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const handle = setInterval(() => tick(Date.now()), 500);
		function sync(event: StorageEvent) {
			if (event.key === storage) set(read(storage, ""));
		}
		window.addEventListener("storage", sync);
		return () => {
			clearInterval(handle);
			window.removeEventListener("storage", sync);
		};
	}, [storage]);
	function apply(value: typeof empty) {
		set(value);
		try {
			localStorage.setItem(storage, JSON.stringify(value));
			warn(false);
		} catch {
			warn(true);
		}
		tick(Date.now());
	}
	const ms = elapsed(timer.start, timer.spent, now),
		seconds = Math.floor(ms / 1000),
		left = timer.length ? Math.max(0, timer.length * 60 - seconds) : seconds;
	const finished = timer.length > 0 && left === 0;
	const parent = items.find((i) => i.id === timer.parent);
	const choices = [25, 50, 5, 15, 0];
	const recording = !!timer.first || !!timer.start || !!timer.spent;
	return (
		<div ref={panel} className="timer">
			{expanded && (
				<div className="fields">
					<label>
						{t("Vincular sesión", "Link session")}
						<select
							value={parent?.id ?? ""}
							onChange={(e) => apply({ ...timer, parent: e.target.value })}
						>
							<option value="">—</option>
							{items
								.filter((i) => i.kind === "task" || i.kind === "project")
								.map((i) => (
									<option key={i.id} value={i.id}>
										{i.title}
									</option>
								))}
						</select>
					</label>
					<label>
						{t("Minutos (0 = cronómetro)", "Minutes (0 = stopwatch)")}
						<input
							type="number"
							disabled={recording}
							value={timer.length}
							min={0}
							max={1440}
							onChange={(e) => {
								const n = Number(e.target.value);
								if (Number.isInteger(n) && n >= 0 && n <= 1440)
									apply({ ...timer, length: n });
							}}
						/>
					</label>
				</div>
			)}
			<select
				aria-label="Modo / Mode"
				disabled={recording}
				value={timer.length}
				onChange={(e) => apply({ ...timer, length: +e.target.value })}
			>
				{[...new Set([...choices, timer.length])].map((n) => (
					<option key={n} value={n}>
						{n === 25
							? "Pomodoro"
							: n
								? n + " min"
								: t("Cronómetro", "Stopwatch")}
					</option>
				))}
			</select>
			{parent && !expanded && <p>{parent.title}</p>}
			<strong>
				{[Math.floor(left / 60), left % 60]
					.map((n) => String(n).padStart(2, "0"))
					.join(":")}
			</strong>
			{issue && (
				<p role="alert">
					{t(
						"Este navegador no permite guardar el temporizador.",
						"Timer storage unavailable.",
					)}
				</p>
			)}
			{finished && (
				<p role="status">
					{t(
						"Tiempo cumplido. Pulsa ✓ para registrar.",
						"Time is up. Press ✓ to record.",
					)}
				</p>
			)}
			<div className="row">
				<button
					type="button"
					title={t("Reiniciar", "Reset")}
					onClick={() =>
						apply({ ...empty, length: timer.length, parent: timer.parent })
					}
				>
					<RotateCcw />
				</button>
				<button
					type="button"
					className="primary"
					disabled={finished}
					onClick={() => {
						const instant = Date.now();
						apply({
							...timer,
							start: timer.start ? 0 : instant,
							first: timer.first || instant,
							spent: elapsed(timer.start, timer.spent, instant),
						});
					}}
				>
					{timer.start ? <Pause /> : <Play />}
					{timer.start ? t("Pausar", "Pause") : t("Iniciar", "Start")}
				</button>
				<button
					type="button"
					disabled={seconds < 1}
					title={t("Registrar", "Record")}
					onClick={async () => {
						const started = new TZDate(timer.first || now - ms, zone);
						const duration = Math.min(
							1440,
							Math.ceil(
								(timer.length
									? Math.min(timer.length * 60, seconds)
									: seconds) / 60,
							),
						);
						if (
							await record(
								make("session", parent?.title || t("Enfoque", "Focus"), {
									parent: parent?.id || "",
									date: format(started, "yyyy-MM-dd"),
									time: format(started, "HH:mm"),
									duration,
									label: parent?.label || "",
									interruptions: timer.interruptions,
								}),
							)
						)
							apply(empty);
					}}
				>
					<Check />
				</button>
			</div>
			{expanded && (
				<div className="row">
					<button
						type="button"
						disabled={!recording || finished}
						onClick={() =>
							apply({ ...timer, interruptions: timer.interruptions + 1 })
						}
					>
						+ {t("Interrupción", "Interruption")} · {timer.interruptions}
					</button>
					{document.fullscreenEnabled && (
						<button
							type="button"
							title={t("Pantalla completa", "Fullscreen")}
							onClick={() =>
								document.fullscreenElement
									? document.exitFullscreen()
									: panel.current?.requestFullscreen()
							}
						>
							<Maximize2 />
						</button>
					)}
				</div>
			)}
		</div>
	);
}
