import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Check } from "lucide-react";
import { elapsed, make, type Item } from "../lib/model";
import type { Translate } from "../lib/navigation";
const empty = { start: 0, spent: 0, length: 25 };
export function Focus({
	t,
	today,
	storage,
	record,
}: {
	t: Translate;
	today: string;
	storage: string;
	record: (x: Item) => Promise<boolean>;
}) {
	const [timer, set] = useState<typeof empty>(
		() => JSON.parse(localStorage.getItem(storage) || "null") || empty,
	);
	const [now, tick] = useState(Date.now);
	useEffect(() => {
		const handle = setInterval(() => tick(Date.now()), 500);
		return () => clearInterval(handle);
	}, []);
	function apply(value: typeof empty) {
		set(value);
		localStorage.setItem(storage, JSON.stringify(value));
		tick(Date.now());
	}
	const ms = elapsed(timer.start, timer.spent, now),
		seconds = Math.floor(ms / 1000),
		left = timer.length ? Math.max(0, timer.length * 60 - seconds) : seconds;
	return (
		<div className="timer">
			<select
				aria-label="Modo / Mode"
				disabled={!!ms}
				value={timer.length}
				onChange={(e) => apply({ ...empty, length: +e.target.value })}
			>
				{[25, 50, 5, 15, 0].map((n) => (
					<option key={n} value={n}>
						{n === 25
							? "Pomodoro"
							: n
								? n + " min"
								: t("Cronómetro", "Stopwatch")}
					</option>
				))}
			</select>
			<strong>
				{[Math.floor(left / 60), left % 60]
					.map((n) => String(n).padStart(2, "0"))
					.join(":")}
			</strong>
			<div className="row">
				<button
					type="button"
					title={t("Reiniciar", "Reset")}
					onClick={() => apply({ ...empty, length: timer.length })}
				>
					<RotateCcw />
				</button>
				<button
					type="button"
					className="primary"
					onClick={() =>
						apply({
							...timer,
							start: timer.start ? 0 : Date.now(),
							spent: elapsed(timer.start, timer.spent, Date.now()),
						})
					}
				>
					{timer.start ? <Pause /> : <Play />}
					{timer.start ? t("Pausar", "Pause") : t("Iniciar", "Start")}
				</button>
				<button
					type="button"
					disabled={seconds < 1}
					title={t("Registrar", "Record")}
					onClick={async () => {
						if (
							await record(
								make("session", t("Enfoque", "Focus"), {
									date: today,
									duration: Math.min(
										1440,
										Math.ceil(
											(timer.length
												? Math.min(timer.length * 60, seconds)
												: seconds) / 60,
										),
									),
								}),
							)
						)
							apply(empty);
					}}
				>
					<Check />
				</button>
			</div>
		</div>
	);
}
