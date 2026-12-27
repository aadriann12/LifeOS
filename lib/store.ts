import { useEffect, useRef, useState } from "react";
import { get, update } from "idb-keyval";
import { cloud } from "./cloud";
import { type Data, schema, settings } from "./model";
import { demo } from "./demo";
const key = "lifeos:demo:1";
export function useWorkspace() {
	const [data, show] = useState<Data>(),
		[error, fail] = useState(""),
		[busy, wait] = useState(false),
		[previous, remember] = useState<Data>(),
		[privateMode, mode] = useState(false);
	const revision = useRef(0),
		owner = useRef(""),
		saving = useRef(false);
	async function request(change?: Data) {
		const session = (await cloud?.auth.getSession())?.data.session;
		if (!session || (owner.current && owner.current !== session.user.id))
			throw Error("Sesión caducada / Session expired");
		owner.current = session.user.id;
		const r = await fetch("/api/data", {
			method: change ? "PUT" : "GET",
			headers: {
				authorization: "Bearer " + session.access_token,
				"content-type": "application/json",
			},
			body: change
				? JSON.stringify({ ...change, revision: revision.current })
				: undefined,
		});
		if (r.status === 401) {
			show(undefined);
			remember(undefined);
			localStorage.removeItem("timer:" + owner.current);
			throw Error("Sesión caducada / Session expired");
		}
		if (!r.ok)
			throw Error(
				r.status === 409
					? "Conflicto · Recarga / Reload"
					: "Sin sincronizar / Not synced · " + r.status,
			);
		return r.json();
	}
	// biome-ignore lint/correctness/useExhaustiveDependencies: bootstrap once per mount, request uses refs only
	useEffect(() => {
		let active = true;
		const real = location.pathname === "/access";
		mode(real);
		async function load() {
			if (!real) {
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
			const {
				data: { session },
			} = await cloud.auth.getSession();
			if (!session) {
				location.replace("/about");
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
									name: session.user.user_metadata.full_name || "",
									zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
								}),
								items: [],
							},
				);
		}
		load().catch((e) => fail(String(e)));
		const sub = real
			? cloud?.auth.onAuthStateChange((event, session) => {
					if (
						event === "SIGNED_OUT" ||
						(owner.current && session && session.user.id !== owner.current)
					)
						location.replace("/about");
				})
			: null;
		return () => {
			active = false;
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
