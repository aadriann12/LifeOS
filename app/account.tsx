import { useState } from "react";
import { cloud } from "../lib/cloud";
import type { Translate } from "../lib/navigation";
export function Account({
	t,
	timerKey,
	fail,
}: {
	t: Translate;
	timerKey: string;
	fail: (s: string) => void;
}) {
	const [notice, notify] = useState("");
	async function disconnect() {
		if (!cloud) return;
		wait(true);
		try {
			const { error } = await cloud.rpc("calendar_consent", {
				challenge_value: null,
				callback_uri: null,
			});
			if (error) throw Error();
			notify(t("Conexión revocada", "Connection revoked"));
		} catch {
			notify(
				t("No se pudo revocar la conexión", "Could not revoke connection"),
			);
		} finally {
			wait(false);
		}
	}
	const [confirmation, type] = useState(""),
		[busy, wait] = useState(false);
	async function manage(action: "local" | "global" | "others" | "erase") {
		if (!cloud) return;
		wait(true);
		try {
			if (action === "erase") {
				const session = (await cloud.auth.getSession()).data.session;
				if (!session || "timer:" + session.user.id !== timerKey)
					throw Error(t("Sesión cambiada", "Session changed"));
				const r = await fetch("/api/data", {
					method: "DELETE",
					headers: {
						authorization: "Bearer " + session.access_token,
						"content-type": "application/json",
					},
					body: JSON.stringify({ confirmation }),
				});
				if (!r.ok)
					throw Error(
						t(
							"No se pudo borrar. Vuelve a iniciar sesión y reintenta.",
							"Deletion failed. Sign in again and retry.",
						),
					);
			}
			const { error } = await cloud.auth.signOut({
				scope: action === "erase" ? "local" : action,
			});
			if (error) throw error;
			if (action === "others")
				fail(t("Otras sesiones cerradas", "Other sessions signed out"));
			else {
				localStorage.removeItem(timerKey);
				location.replace("/about");
			}
		} catch (e) {
			fail(String(e));
		} finally {
			wait(false);
		}
	}
	return (
		<fieldset disabled={busy}>
			<details>
				<summary>ChatGPT · MCP</summary>
				<p>
					{t(
						"Añade esta dirección en ChatGPT como aplicación MCP con OAuth. Permite añadir actividades, sin leer tu calendario.",
						"Add this URL to ChatGPT as an MCP app with OAuth. It can add activities without reading your calendar.",
					)}
				</p>
				<input
					aria-label="MCP URL"
					value={location.origin + "/mcp"}
					readOnly
					onFocus={(e) => e.target.select()}
				/>
				<button type="button" onClick={disconnect}>
					{t("Revocar conexión", "Revoke connection")}
				</button>
				{notice && <p role="status">{notice}</p>}
			</details>
			<button type="button" onClick={() => manage("local")}>
				{t("Cerrar sesión", "Sign out")}
			</button>
			<button type="button" onClick={() => manage("others")}>
				{t("Cerrar las demás sesiones", "Sign out other sessions")}
			</button>
			<button type="button" onClick={() => manage("global")}>
				{t("Cerrar todas las sesiones", "Sign out everywhere")}
			</button>
			<details>
				<summary>{t("Eliminar cuenta", "Delete account")}</summary>
				<p>
					{t(
						"Esta acción elimina tu cuenta y todos los registros de LifeOS. Es irreversible. Exporta una copia antes. Necesitas una sesión iniciada hace menos de diez minutos.",
						"This permanently deletes your LifeOS account and all records. Export a backup first. You must have signed in within ten minutes.",
					)}
				</p>
				<label>
					{t("Escribe DELETE para confirmar", "Type DELETE to confirm")}
					<input value={confirmation} onChange={(e) => type(e.target.value)} />
				</label>
				<button
					type="button"
					disabled={confirmation !== "DELETE"}
					onClick={() => manage("erase")}
				>
					{t("Eliminar definitivamente", "Permanently delete")}
				</button>
			</details>
		</fieldset>
	);
}
