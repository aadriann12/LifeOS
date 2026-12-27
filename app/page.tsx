"use client";
import { useEffect, useState } from "react";
import {
	Search,
	Plus,
	Bell,
	PanelLeft,
	Sparkles,
	ChevronRight,
	Flag,
	Clock3,
	Check,
	ArrowRight,
	Undo2,
	Menu,
	Droplets,
	BookOpen,
	Footprints,
	Leaf,
	CalendarDays,
	MoreHorizontal,
	CheckCircle2,
	Timer,
	ListFilter,
	Repeat2,
	ArrowUpRight,
} from "lucide-react";
import { TZDate } from "@date-fns/tz";
import { splitSeries, type Scope } from "../lib/series";
import { Calendar } from "./calendar";
import { Account } from "./account";
import {
	make,
	localDay,
	shift,
	occurs,
	pending,
	clock,
	minutes,
	schema,
	type Item,
	type Data,
	kinds,
} from "../lib/model";
import { nav, pages, type Page } from "../lib/navigation";
import { plan, score } from "../lib/planner";
import { useWorkspace } from "../lib/store";
import { templates } from "../lib/templates";
import { Editor } from "./editor";
import { Dialog, download } from "./ui";
import { Focus } from "./focus";
import { Onboarding } from "./onboarding";
import { SettingsForm } from "./settings";

export default function App() {
	const store = useWorkspace();
	if (!store.data)
		return (
			<main className="loading">
				<img src="/icon.svg" width="48" alt="LifeOS" />
				{store.error || "LifeOS"}
				{store.error && <a href="/about">Volver / Back</a>}
			</main>
		);
	return <Workspace {...store} data={store.data} />;
}
function Workspace({
	data,
	save,
	previous,
	error,
	fail,
	busy,
	privateMode,
	timerKey,
}: ReturnType<typeof useWorkspace> & { data: Data }) {
	const { items, prefs: p } = data;
	const t = (a: string, b: string) => (p.en ? b : a);
	const name = (k: Page) => t(nav[k][1], nav[k][2]);
	const [page, go] = useState<Page>("home"),
		[collapsed, fold] = useState(false),
		[modal, open] = useState(p.ready ? "" : "onboarding"),
		[draft, edit] = useState<Item>(),
		[original, keep] = useState<Item>(),
		[occurrence, pickDay] = useState(""),
		[query, search] = useState(""),
		[now, tick] = useState(Date.now),
		[selected, selectDay] = useState(""),
		[range, span] = useState(1),
		[reflow, replan] = useState(false),
		[energy, setEnergy] = useState(3),
		[place, setPlace] = useState(""),
		[available, limit] = useState(30),
		[count, more] = useState(50),
		[filter, filterBy] = useState(""),
		[board, toggle] = useState(false),
		[incoming, preview] = useState<Data>(),
		[online, connect] = useState(true);
	const date = new TZDate(now, p.zone),
		today = localDay(p.zone),
		day = selected || today,
		minute = date.getHours() * 60 + date.getMinutes();
	const weekday = (d: string, short = false) =>
		new Date(d + "T12:00").toLocaleDateString(
			t("es-ES", "en-US"),
			short
				? { weekday: "short" }
				: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
		);
	const close = () => {
		open("");
		edit(undefined);
		keep(undefined);
		fail("");
		search("");
	};
	const visit = (k: Page) => {
		if (k === "settings") {
			open("settings");
			return;
		}
		go(k);
		close();
		filterBy("");
		more(50);
		selectDay("");
		toggle(false);
	};
	const editOccurrence = (i: Item, d: string) => {
		if (i.kind !== "event" || i.repeat === "none") return editor(i);
		edit(i);
		pickDay(d);
		open("scope");
	};
	const editor = (i: Item) => {
		keep(undefined);
		edit(i);
		open("editor");
	};
	function create(kind: Item["kind"] = "task", d = today) {
		editor({
			...make(kind, "_", {
				date: d,
				repeat: kind === "habit" ? "daily" : "none",
				state: kind === "idea" ? "inbox" : "open",
			}),
			title: "",
		});
	}
	const update = async (i: Item) =>
		save({
			...data,
			items: items.some((x) => x.id === i.id)
				? items.map((x) => (x.id === i.id ? i : x))
				: [i, ...items],
		});
	const organize = (again = false) => {
		replan(again);
		span(1);
		open("plan");
	};
	useEffect(() => {
		const handle = setInterval(() => tick(Date.now()), 15000);
		function keys(e: KeyboardEvent) {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				open("search");
			}
		}
		function network() {
			connect(navigator.onLine);
		}
		network();
		window.addEventListener("keydown", keys);
		window.addEventListener("online", network);
		window.addEventListener("offline", network);
		navigator.serviceWorker?.register("/sw.js").catch(() => undefined);
		return () => {
			clearInterval(handle);
			window.removeEventListener("keydown", keys);
			window.removeEventListener("online", network);
			window.removeEventListener("offline", network);
		};
	}, []);
	useEffect(() => {
		document.documentElement.lang = p.en ? "en" : "es";
	}, [p.en]);
	const active = items.filter((i) => i.state !== "trash");
	const tasks = active.filter(
		(i) => i.kind === "task" && i.state !== "inbox" && i.state !== "paused",
	);
	const completed = (i: Item) => i.state === "done" || i.logs.includes(today);
	const daily = tasks
		.filter((i) => occurs(i, today))
		.sort(
			(a, b) =>
				Number(completed(a)) - Number(completed(b)) || b.priority - a.priority,
		);
	const done = daily.filter(completed).length;
	const inbox = active.filter((i) => i.state === "inbox" || i.kind === "idea");
	const habits = active.filter(
		(i) => i.kind === "habit" && pending(i) && occurs(i, today),
	);
	const scheduled = (d: string) =>
		active
			.filter(
				(i) =>
					i.state !== "paused" &&
					occurs(i, d) &&
					(i.kind === "event" ||
						(i.time &&
							["habit", "routine", "task", "workout", "study"].includes(
								i.kind,
							))),
			)
			.sort((a, b) => a.time.localeCompare(b.time));
	const due = tasks.filter(
		(i) => pending(i) && i.due && i.due <= shift(today, 1),
	);
	const link = (k: Page) => {
		const [Icon] = nav[k];
		return (
			<button
				type="button"
				key={k}
				className={page === k ? "active" : ""}
				title={name(k)}
				onClick={() => visit(k)}
			>
				<Icon />
				<span>{name(k)}</span>
				{k === "inbox" && !!inbox.length && <small>{inbox.length}</small>}
			</button>
		);
	};
	const action = t("Organizar mi día", "Plan my day");
	const add = t("Añadir tarea", "Add task");
	const planButton = (
		<button type="button" className="primary" onClick={() => organize()}>
			<Sparkles size={17} />
			{action}
		</button>
	);
	const empty = (
		<p className="muted">
			{t(
				"Sin registros. Añade el primero con +.",
				"Nothing here yet. Use + to get started.",
			)}
		</p>
	);
	const linked = new Map<string, Item[]>();
	for (const x of tasks)
		if (x.parent) {
			const group = linked.get(x.parent) ?? [];
			group.push(x);
			linked.set(x.parent, group);
		}
	const row = (i: Item, occurrence: string | number = today) => {
		const logDay = typeof occurrence === "string" ? occurrence : today;
		const checked = i.state === "done" || i.logs.includes(logDay);
		const children = linked.get(i.id) ?? [];
		const percent =
			i.kind === "goal" && i.target
				? Math.round((i.value * 100) / i.target)
				: children.length
					? Math.round(
							(children.filter((x) => x.state === "done").length * 100) /
								children.length,
						)
					: null;
		return (
			<fieldset
				className="entry"
				key={i.id}
				draggable
				onDragStart={(e) => e.dataTransfer.setData("text/plain", i.id)}
			>
				{["task", "habit"].includes(i.kind) && i.state !== "trash" && (
					<button
						type="button"
						className={"check " + (checked ? "checked" : "")}
						aria-label={t("Completar ", "Complete ") + i.title}
						aria-pressed={checked}
						onClick={() =>
							update(
								i.repeat === "none"
									? { ...i, state: checked ? "open" : "done" }
									: {
											...i,
											logs: checked
												? i.logs.filter((d) => d !== logDay)
												: [...i.logs, logDay],
										},
							)
						}
					>
						{checked && <Check size={14} />}
					</button>
				)}
				<button
					type="button"
					className={"entryName " + (checked ? "finished" : "")}
					onClick={() => editor(i)}
				>
					{i.title}
					{page !== "home" && (
						<small>
							{[
								i.date,
								i.time,
								i.kind === "money" ? i.value + " ct" : i.body.slice(0, 60),
							]
								.filter(Boolean)
								.join(" · ")}
						</small>
					)}
					{percent !== null && (
						<small>
							{percent}% · {children.length} {name("task")}
						</small>
					)}
				</button>
				{i.label && (
					<span
						className={
							"chip c" +
							(["Trabajo", "Personal", "Estudios", "Salud"].indexOf(i.label) +
								1)
						}
					>
						{i.label}
					</span>
				)}
				{["task", "session"].includes(i.kind) && (
					<small className="duration">
						<Clock3 size={14} />
						{i.duration === 60 ? "1 h" : i.duration + " min"}
					</small>
				)}
				{i.kind === "task" && (
					<Flag size={16} className={"flag f" + i.priority} />
				)}
				{i.state === "trash" && (
					<button
						type="button"
						title={t("Restaurar", "Restore")}
						onClick={() => update({ ...i, state: "open" })}
					>
						<Undo2 />
					</button>
				)}
			</fieldset>
		);
	};
	const rows = (list: Item[]) => (
		<>
			{list.length ? list.slice(0, count).map(row) : empty}
			{list.length > count && (
				<button type="button" onClick={() => more(count + 50)}>
					{t("Ver más", "Show more")}
				</button>
			)}
		</>
	);
	const taskCard = (
		<article>
			<header>
				<CheckCircle2 />
				<h2>{t("Tareas de hoy", "Today's tasks")}</h2>
				<span className="badge">
					{done}/{daily.length}
				</span>
				<button
					type="button"
					className="push text"
					onClick={() => visit("today")}
				>
					{t("Ver todas", "See all")}
					<ChevronRight size={16} />
				</button>
			</header>
			<div className="progress">
				<div style={{ width: (100 * done) / (daily.length || 1) + "%" }} />
			</div>
			{daily.length ? daily.slice(0, 4).map(row) : empty}
			<button type="button" className="text add" onClick={() => create()}>
				<Plus size={17} />
				{add}
			</button>
		</article>
	);
	const agenda = (d: string, short = false) => {
		const list = scheduled(d);
		return (
			<div className="timeline">
				{list.length
					? list.slice(0, short ? 5 : count).map((i, j) => (
							<button
								type="button"
								key={i.id}
								onClick={() => editOccurrence(i, d)}
							>
								<time>{i.time || "—"}</time>
								<i className={"dot d" + (j % 5)} />
								<div>
									<b>{i.title}</b>
									<small>
										{i.time
											? i.time + " – " + clock(minutes(i.time) + i.duration)
											: t("Todo el día", "All day")}
									</small>
								</div>
							</button>
						))
					: empty}
			</div>
		);
	};
	const agendaCard = (
		<article>
			<header>
				<CalendarDays />
				<h2>{t("Agenda de hoy", "Today's agenda")}</h2>
				<button
					type="button"
					className="push text"
					onClick={() => visit("calendar")}
				>
					{t("Calendario", "Calendar")}
					<ChevronRight size={16} />
				</button>
			</header>
			{agenda(today, true)}
			<button
				type="button"
				className="add text"
				onClick={() => create("event")}
			>
				<Plus size={17} />
				{t("Añadir evento", "Add event")}
			</button>
		</article>
	);
	const week = Array.from({ length: 7 }, (_, j) => shift(today, j - 6));
	const habitCard = (
		<article>
			<header>
				<Repeat2 />
				<h2>{name("habit")}</h2>
				<span className="badge">
					{habits.filter((i) => i.logs.includes(today)).length}/{habits.length}
				</span>
				<button
					type="button"
					className="push text"
					onClick={() => visit("habit")}
				>
					{t("Ver todos", "See all")}
					<ChevronRight size={16} />
				</button>
			</header>
			<div className="habit">
				<span />
				{week.map((d) => (
					<small key={d}>{weekday(d, true)[0].toUpperCase()}</small>
				))}
			</div>
			{!habits.length && empty}
			{habits.slice(0, 5).map((i, j) => {
				const Icon = [Droplets, BookOpen, Leaf, Footprints][j % 4];
				return (
					<div className={"habit h" + (j % 4)} key={i.id}>
						<button type="button" onClick={() => editor(i)}>
							<Icon />
							{i.title}
						</button>
						{week.map((d) => (
							<button
								type="button"
								key={d}
								disabled={!occurs(i, d)}
								title={i.title + " " + d}
								aria-pressed={i.logs.includes(d)}
								onClick={() =>
									update({
										...i,
										logs: i.logs.includes(d)
											? i.logs.filter((x) => x !== d)
											: [...i.logs, d],
									})
								}
							>
								{i.logs.includes(d) && <Check size={14} />}
							</button>
						))}
					</div>
				);
			})}
		</article>
	);
	const focus = (
		<article>
			<header>
				<Timer />
				<h2>{name("focus")}</h2>
				{page === "home" && (
					<button
						type="button"
						title={name("focus")}
						className="push"
						onClick={() => visit("focus")}
					>
						<ArrowUpRight />
					</button>
				)}
			</header>
			<Focus today={today} t={t} storage={timerKey} record={update} />
		</article>
	);
	const home = (
		<>
			<section className="hero">
				<div className="date">
					<CalendarDays size={16} />
					<span>{weekday(today)}</span>
				</div>
				<h1>
					{date.getHours() < 12
						? t("Buenos días", "Good morning")
						: date.getHours() < 20
							? t("Buenas tardes", "Good afternoon")
							: t("Buenas noches", "Good evening")}
					{p.name ? ", " + p.name.split(" ")[0] : ""}
				</h1>
				<p>
					{t("Tienes", "You have")}{" "}
					<b>
						{daily.length - done} {t("tareas pendientes", "pending tasks")}
					</b>{" "}
					{t("y", "and")}{" "}
					<b>
						{scheduled(today).length} {t("eventos", "events")}
					</b>{" "}
					{t("para hoy.", "today.")}
				</p>
				{planButton}
			</section>
			<div className="dashboard">
				<div>
					{taskCard}
					{!p.simple && !p.hidden.includes("habit") && habitCard}
				</div>
				<div>
					{agendaCard}
					{!p.simple && !p.hidden.includes("focus") && focus}
				</div>
			</div>
		</>
	);
	const suggestion =
		modal === "now"
			? tasks
					.filter(
						(i) =>
							pending(i) &&
							!i.logs.includes(today) &&
							i.duration <= available &&
							i.energy <= energy &&
							(!place ||
								!i.place ||
								i.place.toLowerCase() === place.toLowerCase()) &&
							(!i.date || i.date <= today) &&
							(!i.depends ||
								tasks.find((x) => x.id === i.depends)?.state === "done"),
					)
					.sort((a, b) => score(b, today) - score(a, today))
					.slice(0, 3)
			: [];
	const proposal =
		modal === "plan" ? plan(data, today, minute + 1, range, reflow) : null;
	const title =
		modal === "scope"
			? t("Editar evento", "Edit event")
			: modal === "editor"
				? draft?.title
					? t("Editar", "Edit")
					: t("Crear", "Create")
				: modal === "plan"
					? action
					: modal === "search"
						? t("Buscar", "Search")
						: modal === "now"
							? t("¿Qué hago ahora?", "What now?")
							: modal === "alerts"
								? t("Próximos vencimientos", "Upcoming deadlines")
								: modal === "import"
									? t("Restaurar copia", "Restore backup")
									: modal === "menu"
										? "LifeOS"
										: name("settings");
	const list = (
		page === "today"
			? daily
			: page === "inbox"
				? inbox
				: page === "trash"
					? items.filter((i) => i.state === "trash")
					: page === "task"
						? tasks
						: active.filter((i) => i.kind === page)
	).filter(
		(i) =>
			!filter ||
			(filter === "late" && i.due && i.due < today && pending(i)) ||
			(filter === "week" && i.date >= today && i.date <= shift(today, 6)) ||
			(filter === "none" && !i.date) ||
			filter === i.state,
	);
	const newKind =
		page === "inbox"
			? "idea"
			: page === "calendar"
				? "event"
				: page === "focus"
					? "session"
					: kinds.find((k) => k === page) || "task";
	const sessions = active.filter((i) => i.kind === "session");
	const matches = (s: string) => s.toLowerCase().includes(query.toLowerCase());
	const menu = pages.slice(0, 13).filter((k) => !p.hidden.includes(k));
	const navigation = (
		<>
			{menu.map((k) => (
				<div key={k}>
					{k === "task" && <h4>{t("Mi espacio", "Workspace")}</h4>}
					{k === "more" && <hr />}
					{link(k)}
				</div>
			))}
		</>
	);
	return (
		<div
			className={
				"shell " +
				p.theme +
				(collapsed ? " folded" : "") +
				(p.compact ? " compact" : "")
			}
			style={{ "--accent": p.accent } as React.CSSProperties}
		>
			<aside>
				<div className="brand">
					<img alt="" width="34" src="/icon.svg" />
					<span>LifeOS</span>
					<button
						type="button"
						title={t("Plegar", "Collapse")}
						className="push"
						onClick={() => fold(!collapsed)}
					>
						<PanelLeft />
					</button>
				</div>
				<nav>{navigation}</nav>
				<div className="bottom">
					<button type="button" onClick={() => open("now")}>
						<Sparkles />
						<span>{t("¿Qué hago ahora?", "What now?")}</span>
					</button>
					<button type="button" onClick={() => open("settings")}>
						<SettingsIcon />
						<span>{name("settings")}</span>
					</button>
				</div>
			</aside>
			<div className="main">
				<div className="top">
					<button
						type="button"
						className="mobile"
						title="Menu"
						onClick={() => open("menu")}
					>
						<Menu />
					</button>
					<button
						type="button"
						className="search"
						aria-label={t("Buscar", "Search")}
						onClick={() => open("search")}
					>
						<Search />
						<span>{t("Buscar en LifeOS...", "Search LifeOS...")}</span>
						<kbd>⌘ K</kbd>
					</button>
					<div className="push row">
						{!online && <small>Offline</small>}
						{previous && (
							<button
								type="button"
								title={t("Deshacer", "Undo")}
								onClick={() => save(previous, true)}
							>
								<Undo2 />
							</button>
						)}
						<button type="button" className="primary" onClick={() => create()}>
							<Plus size={18} />
							{t("Crear", "Create")}
						</button>
						<button
							type="button"
							className="bell"
							title={titleAlerts(t)}
							onClick={() => open("alerts")}
						>
							<Bell />
							{!!due.length && <i />}
						</button>
						<button
							type="button"
							className="avatar"
							title={name("settings")}
							onClick={() => open("settings")}
						>
							{p.name.slice(0, 2).toUpperCase() || "L"}
						</button>
					</div>
				</div>
				<main>
					{error && !modal && <p role="alert">{error}</p>}
					{page === "home" ? (
						home
					) : (
						<>
							<header className="pageTitle">
								<h1>{name(page)}</h1>
								{["today", "task", "calendar"].includes(page) && planButton}
								{!["trash", "more", "stats"].includes(page) && (
									<button
										type="button"
										className="outline"
										onClick={() =>
											create(newKind, page === "calendar" ? day : today)
										}
									>
										<Plus />
										{t("Crear", "Create")}
									</button>
								)}
							</header>
							{page === "more" ? (
								<article className="modules">
									{pages.slice(14).map(link)}
								</article>
							) : page === "calendar" ? (
								<Calendar
									day={day}
									today={today}
									items={active}
									selectDay={selectDay}
									t={t}
									render={(d) => (
										<section key={d}>
											<h3>{weekday(d)}</h3>
											{agenda(d)}
											{active
												.filter(
													(i) =>
														!i.time &&
														[
															"task",
															"habit",
															"routine",
															"workout",
															"study",
														].includes(i.kind) &&
														i.state !== "paused" &&
														i.state !== "inbox" &&
														occurs(i, d),
												)
												.slice(0, count)
												.map((i) => row(i, d))}
										</section>
									)}
								/>
							) : page === "stats" ? (
								<article>
									{week.map((d) => (
										<div className="entry" key={d}>
											{d}
											<progress
												max={Math.max(1, tasks.length)}
												value={
													tasks.filter(
														(i) => occurs(i, d) && i.state === "done",
													).length
												}
											/>
											{
												tasks.filter((i) => occurs(i, d) && i.state === "done")
													.length
											}{" "}
											✓ ·{" "}
											{sessions
												.filter((i) => i.date === d)
												.reduce((a, b) => a + b.duration, 0)}{" "}
											min
										</div>
									))}
									{rows(sessions)}
								</article>
							) : (
								<>
									{page === "focus" && focus}
									{page === "habit" && habitCard}
									<article>
										{page === "template" && (
											<button
												type="button"
												className="outline"
												onClick={() => {
													const preset = templates(t).filter(
														(x) =>
															!items.some(
																(y) =>
																	y.kind === "template" && x.title === y.title,
															),
													);
													save({ ...data, items: [...preset, ...items] });
												}}
											>
												{t(
													"Añadir biblioteca de 25 plantillas",
													"Add library of 25 templates",
												)}
											</button>
										)}
										{page === "money" && (
											<h2>
												Σ{" "}
												{active
													.filter((i) => i.kind === "money")
													.reduce((n, i) => n + BigInt(i.value), 0n)
													.toString()}{" "}
												ct
											</h2>
										)}
										{page === "task" && (
											<header>
												<ListFilter />
												<select
													aria-label="Filter"
													value={filter}
													onChange={(e) => filterBy(e.target.value)}
												>
													{["", "week", "late", "none", "done"].map((v, j) => (
														<option value={v} key={v}>
															{t(
																[
																	"Todas",
																	"7 días",
																	"Vencidas",
																	"Sin fecha",
																	"Completadas",
																][j],
																["All", "7 days", "Overdue", "Undated", "Done"][
																	j
																],
															)}
														</option>
													))}
												</select>
												<button
													type="button"
													className="outline"
													onClick={() => toggle(!board)}
												>
													{board ? t("Lista", "List") : "Kanban"}
												</button>
											</header>
										)}
										{board ? (
											<div className="board">
												{(["open", "doing", "done"] as const).map((s, j) => (
													<section
														aria-label={s}
														key={s}
														onDragOver={(e) => e.preventDefault()}
														onDrop={(e) => {
															const i = tasks.find(
																(x) =>
																	x.id === e.dataTransfer.getData("text/plain"),
															);
															if (i) update({ ...i, state: s });
														}}
													>
														<h3>
															{t(
																["Pendiente", "En progreso", "Completada"][j],
																s,
															)}
														</h3>
														{rows(list.filter((i) => i.state === s))}
													</section>
												))}
											</div>
										) : (
											rows(page === "focus" ? sessions : list)
										)}
									</article>
								</>
							)}
						</>
					)}
					{!privateMode && (
						<a className="demo" href="/about">
							{t(
								"Demo local · Acerca de LifeOS e inicio de sesión",
								"Local demo · About LifeOS and sign in",
							)}
						</a>
					)}
				</main>
			</div>
			<nav className="mobilebar">
				{link("home")}
				{link("calendar")}
				<button
					type="button"
					className="primary"
					title={add}
					onClick={() => create()}
				>
					<Plus />
				</button>
				{link("task")}
				<button type="button" onClick={() => open("menu")}>
					<MoreHorizontal />
					{t("Más", "More")}
				</button>
			</nav>
			{modal && (
				<Dialog title={title} close={close}>
					{error && <p role="alert">{error}</p>}
					{busy && <progress />}
					{modal === "menu" && (
						<nav>
							{navigation}
							{link("settings")}
							<button type="button" onClick={() => open("now")}>
								{t("¿Qué hago ahora?", "What now?")}
							</button>
						</nav>
					)}
					{modal === "scope" &&
						draft &&
						(["one", "future", "all"] as Scope[]).map((scope, j) => (
							<button
								type="button"
								className="text"
								key={scope}
								onClick={() => {
									const parts = splitSeries(draft, occurrence, scope);
									keep(parts.original);
									edit(parts.draft);
									open("editor");
								}}
							>
								{t(
									["Solo este evento", "Este y siguientes", "Toda la serie"][j],
									["This event", "This and following", "Entire series"][j],
								)}
							</button>
						))}
					{modal === "editor" && draft && (
						<Editor
							initial={draft}
							items={items}
							t={t}
							today={today}
							apply={async (i) => {
								const batch = i.body
									.split("\n")
									.map((l) => l.trim())
									.filter(Boolean);
								if (batch.some((l) => l.length > 240)) {
									fail(
										t(
											"Máximo 240 caracteres por línea",
											"Max 240 characters per line",
										),
									);
									return;
								}
								if (
									await save({
										...data,
										items: [
											...batch.map((title) =>
												make("task", title, { date: today, label: i.label }),
											),
											...items,
										],
									})
								)
									visit("today");
							}}
							submit={async (i) => {
								if (original) {
									if (
										await save({
											...data,
											items: [
												i,
												...items.map((x) =>
													x.id === original.id ? original : x,
												),
											],
										})
									)
										close();
								} else if (await update(i)) close();
							}}
						/>
					)}
					{modal === "alerts" && rows(due)}
					{modal === "now" && (
						<>
							<label>
								{t("Minutos disponibles", "Available minutes")}
								<input
									type="number"
									value={available}
									onChange={(e) => limit(+e.target.value)}
								/>
							</label>
							<div className="fields">
								<label>
									{t("Energía", "Energy")}
									<select
										value={energy}
										onChange={(e) => setEnergy(+e.target.value)}
									>
										{[1, 2, 3].map((n) => (
											<option key={n}>{n}</option>
										))}
									</select>
								</label>
								<label>
									{t("Lugar", "Place")}
									<input
										value={place}
										onChange={(e) => setPlace(e.target.value)}
									/>
								</label>
							</div>
							{suggestion.length
								? suggestion.map((i) => (
										<section key={i.id}>
											{row(i)}
											<small>
												{t(
													"Cabe en el tiempo disponible",
													"Fits available time",
												)}{" "}
												· {t("Prioridad", "Priority")} {i.priority} ·{" "}
												{active.find((x) => x.id === i.parent)?.title}
											</small>
											<button
												type="button"
												className="text"
												onClick={async () => {
													if (await update({ ...i, state: "doing" }))
														visit("focus");
												}}
											>
												{t("Comenzar", "Start")}
											</button>
										</section>
									))
								: empty}
						</>
					)}
					{modal === "search" && (
						<>
							<input
								aria-label={title}
								placeholder={title}
								value={query}
								onChange={(e) => search(e.target.value)}
								ref={(el) => {
									el?.focus();
								}}
							/>
							<nav>
								<button type="button" onClick={() => create()}>
									<Plus />
									{add}
								</button>
								<button type="button" onClick={() => organize()}>
									<Sparkles />
									{action}
								</button>
								{pages.filter((k) => matches(name(k))).map(link)}
							</nav>
							{rows(
								active.filter((i) =>
									matches(i.title + " " + i.body + " " + i.label),
								),
							)}
						</>
					)}
					{proposal && (
						<>
							<div className="row">
								<select value={range} onChange={(e) => span(+e.target.value)}>
									<option value={1}>{name("today")}</option>
									<option value={7}>7 {t("días", "days")}</option>
								</select>
								<button
									type="button"
									className={reflow ? "active" : "text"}
									onClick={() => replan(!reflow)}
								>
									{t(
										"Reorganizar lo que queda del día",
										"Replan remaining day",
									)}
								</button>
							</div>
							<p>
								{proposal.free} min {t("libres", "free")} · {p.margin}%{" "}
								{t("de margen", "buffer")}
							</p>
							{!!proposal.conflicts && (
								<p role="alert">
									{proposal.conflicts} min {t("solapados", "overlapping")}
								</p>
							)}
							{proposal.blocks.map((i) => (
								<p key={i.id}>
									<b>
										{i.date} · {i.time} — {i.title}
									</b>
									<br />
									{i.duration} min · {score(i, today)} pts ·{" "}
									{t(
										"Primer hueco por prioridad y plazo",
										"First opening by priority and deadline",
									)}
								</p>
							))}
							{!!proposal.missed.length && (
								<>
									<h3>
										{t("Sin hueco o bloqueadas", "Unscheduled or blocked")}
									</h3>
									{proposal.missed.map((i) => (
										<p key={i.id}>{i.title}</p>
									))}
								</>
							)}
							{!proposal.blocks.length && (
								<p>
									{t(
										"No hay cambios para aplicar. Prueba con siete días.",
										"No changes. Try seven days.",
									)}
								</p>
							)}
							<button
								type="button"
								className="primary"
								disabled={!proposal.blocks.length}
								onClick={async () => {
									if (
										await save({
											...data,
											items: items.map(
												(i) => proposal.blocks.find((b) => b.id === i.id) ?? i,
											),
										})
									)
										close();
								}}
							>
								{t("Aplicar plan", "Apply plan")}
							</button>
						</>
					)}
					{modal === "onboarding" && (
						<Onboarding
							data={data}
							submit={async (value) => {
								if (await save(value)) close();
							}}
						/>
					)}
					{modal === "settings" && (
						<button
							type="button"
							className="text"
							onClick={() => open("onboarding")}
						>
							{t("Configuración guiada", "Guided setup")}
						</button>
					)}
					{modal === "settings" && (
						<SettingsForm
							data={data}
							t={t}
							submit={async (prefs) => {
								if (await save({ ...data, prefs })) close();
							}}
						/>
					)}
					{modal === "settings" && (
						<>
							<hr />
							<button
								type="button"
								className="text"
								onClick={() =>
									download(
										JSON.stringify({ version: 1, ...data }),
										"lifeos.json",
									)
								}
							>
								{t("Exportar copia", "Export backup")}
							</button>
							<label>
								{t("Restaurar JSON", "Restore JSON")}
								<input
									type="file"
									accept=".json"
									onChange={async (e) => {
										try {
											const file = e.target.files?.[0];
											if (!file || file.size > 4000000) throw Error();
											const v = JSON.parse(await file.text());
											if (v.version !== 1) throw Error();
											preview(schema.parse(v));
											open("import");
										} catch {
											fail(t("Copia inválida", "Invalid backup"));
										}
									}}
								/>
							</label>
							{privateMode ? (
								<Account t={t} timerKey={timerKey} fail={fail} />
							) : (
								<a href="/about">
									{t("Demo local · Acceder con Google", "Local demo · Sign in")}
								</a>
							)}
						</>
					)}
					{modal === "import" && incoming && (
						<>
							<p>
								{incoming.items.length} ·{" "}
								{incoming.items
									.slice(0, 5)
									.map((i) => i.title)
									.join(", ")}
							</p>
							<button
								type="button"
								className="primary"
								onClick={async () => {
									if (await save(incoming)) close();
								}}
							>
								{t("Reemplazar todos mis datos", "Replace all my data")}
							</button>
						</>
					)}
				</Dialog>
			)}
		</div>
	);
}
const SettingsIcon = nav.settings[0];
function titleAlerts(t: (a: string, b: string) => string) {
	return t("Notificaciones", "Notifications");
}
