import { useEffect, useRef, useState } from "react";
import { get, update } from "idb-keyval";
import { blockedTransport, cloud, recovering } from "./cloud";
import { type Data, schema, settings } from "./model";
import { demo } from "./demo";
const key = "lifeos:demo:1";
const expired = "Sesión caducada / Session expired";
const loginFailed =
	"El enlace ha caducado o no se pudo completar el acceso. Vuelve a iniciar sesión. / Sign-in could not finish. Please try again.";
export function useWorkspace() {
	const [recovery, resetPassword] = useState(false);
	const [data, show] = useState<Data>(),
		[error, fail] = useState(""),
		[busy, wait] = useState(false),
		[previous, remember] = useState<Data>(),
		[privateMode, mode] = useState(false);
	const revision = useRef(0),
		owner = useRef(""),
		saving = useRef(false);
	function clearPrivateWorkspace() {
		const account = owner.current;
		owner.current = "";
		revision.current = 0;
		show(undefined);
		remember(undefined);
		if (account) localStorage.removeItem("timer:" + account);
	}
	async function request(change?: Data, checkOnly = false) {
		const account = owner.current;
		const session = (await cloud?.auth.getSession())?.data.session;
		if (
			!account ||
			!session ||
			account !== session.user.id ||
			owner.current !== account
		)
			throw Error(expired);
		const r = await fetch("/api/data", {
			method: checkOnly ? "HEAD" : change ? "PUT" : "GET",
			cache: "no-store",
			referrerPolicy: "no-referrer",
			headers: {
				authorization: "Bearer " + session.access_token,
				"content-type": "application/json",
			},
			body: change
				? JSON.stringify({ ...change, revision: revision.current })
				: undefined,
		});
		if (owner.current !== account) throw Error(expired);
		if (r.status === 401) {
			clearPrivateWorkspace();
			throw Error(expired);
		}
		if (!r.ok)
			throw Error(
				r.status === 409
					? "Conflicto · Recarga / Reload"
					: "Sin sincronizar / Not synced · " + r.status,
			);
		if (checkOnly) return Number(r.headers.get("X-Workspace-Revision"));
		const result = await r.json();
		if (owner.current !== account) throw Error(expired);
		return result;
	}
	// biome-ignore lint/correctness/useExhaustiveDependencies: bootstrap once per mount, request uses refs only
	useEffect(() => {
		let active = true;
		const real = location.pathname === "/access";
		mode(real);
		async function load() {
			if (
				blockedTransport &&
				(real || !new URLSearchParams(location.search).has("demo"))
			)
				throw Error("El acceso requiere HTTPS / Sign-in requires HTTPS");
			if (!real) {
				if (
					cloud &&
					navigator.onLine &&
					!new URLSearchParams(location.search).has("demo")
				) {
					const {
						data: { session },
					} = await cloud.auth.getSession();
					if (active) location.replace(session ? "/access" : "/about");
					return;
				}
				let saved = await get(key);
				if (saved === undefined) {
					// Seed once, even when two fresh tabs race to create the workspace.
					await update(key, (current) => current ?? { ...demo(), revision: 0 });
					saved = await get(key);
				}
				if (active) {
					revision.current = saved?.revision ?? 0;
					show(schema.parse(saved));
				}
				return;
			}
			if (!cloud) throw Error("Configura Supabase / Configure Supabase");
			const { error: callbackError } = await cloud.auth.initialize();
			if (!active) return;
			if (callbackError || new URLSearchParams(location.search).has("code")) {
				// PKCE removes the code after successful exchange. Keep failed callbacks out of the address bar.
				history.replaceState(history.state, "", location.pathname);
				throw Error(loginFailed);
			}
			const {
				data: { session },
				error: sessionError,
			} = await cloud.auth.getSession();
			if (!active) return;
			if (sessionError) throw Error(expired);
			if (!session) {
				location.replace("/about");
				return;
			}
			owner.current = session.user.id;
			if (recovering) {
				resetPassword(true);
				return;
			}
			const snapshot = await request();
			revision.current = snapshot?.revision ?? 0;
			if (active)
				show(
					snapshot
						? schema.parse(snapshot)
						: {
								prefs: settings.parse({
									name:
										typeof session.user.user_metadata.full_name === "string"
											? session.user.user_metadata.full_name.slice(0, 80)
											: "",
									zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
								}),
								items: [],
							},
				);
		}
		load().catch((e) => {
			if (active) fail(e instanceof Error ? e.message : String(e));
		});
		let checking = false;
		async function checkSession() {
			if (
				!active ||
				checking ||
				!owner.current ||
				document.hidden ||
				!navigator.onLine
			)
				return;
			checking = true;
			try {
				const remote = await request(undefined, true);
				const canRefresh = () =>
					active && !saving.current && !document.querySelector("dialog[open]");
				if (remote > revision.current && canRefresh()) {
					const snapshot = await request();
					if (
						snapshot &&
						snapshot.revision > revision.current &&
						canRefresh()
					) {
						const next = schema.parse(snapshot);
						revision.current = snapshot.revision;
						remember(undefined);
						show(next);
					}
				}
			} catch (e) {
				if (active && e instanceof Error && e.message === expired) {
					clearPrivateWorkspace();
					fail(expired);
				}
			} finally {
				checking = false;
			}
		}
		const timer = real ? window.setInterval(checkSession, 120000) : undefined;
		if (real) {
			document.addEventListener("visibilitychange", checkSession);
			window.addEventListener("online", checkSession);
			window.addEventListener("pageshow", checkSession);
		}
		const sub = real
			? cloud?.auth.onAuthStateChange((event, session) => {
					if (
						event === "SIGNED_OUT" ||
						(owner.current && session && session.user.id !== owner.current)
					) {
						clearPrivateWorkspace();
						location.replace("/about");
					}
				})
			: null;
		return () => {
			active = false;
			window.clearInterval(timer);
			document.removeEventListener("visibilitychange", checkSession);
			window.removeEventListener("online", checkSession);
			window.removeEventListener("pageshow", checkSession);
			sub?.data.subscription.unsubscribe();
		};
	}, []);
	async function save(next: Data, undo = false) {
		if (saving.current) return false;
		saving.current = true;
		wait(true);
		fail("");
		try {
			const result = schema.safeParse(next);
			if (!result.success)
				throw Error(
					"Datos inválidos o dependencia circular / Invalid data or cycle",
				);
			if (privateMode) revision.current = await request(result.data);
			else {
				await update(key, (current) => {
					if ((current?.revision ?? 0) !== revision.current)
						throw Error("Conflicto · Recarga / Reload");
					return { ...result.data, revision: revision.current + 1 };
				});
				revision.current++;
			}
			remember(undo ? undefined : data);
			show(result.data);
			return true;
		} catch (e) {
			fail(String(e));
			return false;
		} finally {
			saving.current = false;
			wait(false);
		}
	}
	return {
		recovery,
		timerKey: privateMode ? "timer:" + owner.current : "timer:demo",
		data,
		error,
		fail,
		busy,
		privateMode,
		save,
		previous,
	};
}
