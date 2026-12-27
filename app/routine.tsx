import { useEffect, useRef, useState } from "react";
import { elapsed, type Item } from "../lib/model";
import type { Translate } from "../lib/navigation";
import { Play, Pause, SkipForward, Maximize2 } from "lucide-react";
export function Routine({
	source,
	t,
	today,
	finish,
}: {
	source: Item;
	t: Translate;
	today: string;
	finish: (i: Item) => void;
}) {
	const steps = source.body
		.split("\n")
		.map((s) => s.trim())
		.filter(Boolean);
	const [index, set] = useState(0),
		[start, run] = useState(Date.now),
		[spent, track] = useState(0),
		[now, tick] = useState(Date.now);
	const panel = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const handle = setInterval(() => tick(Date.now()), 500);
		return () => clearInterval(handle);
	}, []);
	const left = Math.max(
		0,
		Math.ceil(
			(source.duration * 60) / steps.length - elapsed(start, spent, now) / 1000,
		),
	);
	function next(done: boolean) {
		if (index + 1 === steps.length) {
			finish({
				...source,
				logs: done ? [...new Set([...source.logs, today])] : source.logs,
			});
			return;
		}
		track(0);
		run(Date.now());
		set(index + 1);
	}
	return (
		<div className="timer routine" ref={panel}>
			<h2>
				{source.title} · {index + 1}/{steps.length}
			</h2>
			<h3>{steps[index]}</h3>
			<strong>
				{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
			</strong>
			<p>
				{steps[index + 1] && t("Después", "Next") + " · " + steps[index + 1]}
			</p>
			<div className="row">
				<button
					type="button"
					onClick={() => {
						track(elapsed(start, spent, Date.now()));
						run(start ? 0 : Date.now());
					}}
				>
					{start ? <Pause /> : <Play />}
					{start ? t("Pausar", "Pause") : t("Continuar", "Resume")}
				</button>
				<button type="button" onClick={() => next(false)}>
					<SkipForward />
					{t("Saltar", "Skip")}
				</button>
				<button type="button" className="primary" onClick={() => next(true)}>
					{index === steps.length - 1
						? t("Finalizar", "Finish")
						: t("Siguiente", "Next")}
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
		</div>
	);
}
