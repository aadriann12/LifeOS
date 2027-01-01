"use client";
import { useEffect, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { cloud } from "../../lib/cloud";
import { authorization } from "../../lib/connector";
export default function Consent() {
	const [email, setEmail] = useState(""),
		[message, setMessage] = useState(""),
		[busy, setBusy] = useState(false);
	const [request, setRequest] = useState<ReturnType<typeof authorization>>();
	useEffect(() => {
		setRequest(authorization(new URL(location.href)));
		const sub = cloud?.auth.onAuthStateChange((_, session) =>
			setEmail(session?.user.email || ""),
		);
		return () => sub?.data.subscription.unsubscribe();
	}, []);
	async function finish(allow: boolean) {
		if (!request || !cloud || busy) return;
		const target = new URL(request.callback);
		target.searchParams.set("state", request.state);
		if (allow) {
			setBusy(true);
			try {
				const user = await cloud.auth.getUser();
				if (!email || user.data.user?.email !== email) throw Error();
				const { data, error } = await cloud.rpc("calendar_consent", {
					challenge_value: request.challenge,
					callback_uri: request.callback,
				});
				if (error || !data) throw Error();
				target.searchParams.set("code", data);
			} catch {
				setMessage(
					"Abre LifeOS, guarda la configuración de tu cuenta y vuelve a intentarlo.",
				);
				setBusy(false);
				return;
			}
		} else target.searchParams.set("error", "access_denied");
		location.replace(target.href);
	}
	return (
		<main className="about auto">
			<section className="authPanel">
				<div className="brand">
					<img width="34" src="/icon.svg" alt="" />
					LifeOS
				</div>
				<h2>Conectar ChatGPT</h2>
				{request === undefined ? (
					<progress />
				) : !request || !cloud ? (
					<p role="alert">
						Solicitud no válida. Inicia la conexión desde ChatGPT.
					</p>
				) : (
					<fieldset disabled={busy}>
						<p>
							Autoriza solo si acabas de iniciar la conexión en tu propio
							ChatGPT.
						</p>
						<p>
							Podrá añadir entrenamientos, tareas, eventos, hábitos, rutinas y
							sesiones de estudio. No podrá consultar, editar ni borrar tu
							contenido.
						</p>
						<small>
							La conexión dura hasta 90 días. Sustituye la anterior y puedes
							revocarla en Configuración.
						</small>
						{email ? (
							<>
								<p>{email}</p>
								<button
									className="primary"
									type="button"
									onClick={() => finish(true)}
								>
									<CalendarPlus />
									Permitir añadir actividades
								</button>
							</>
						) : (
							<a
								className="primary"
								href="/about"
								target="_blank"
								rel="noreferrer"
							>
								Inicia sesión y vuelve a esta pestaña
							</a>
						)}
						{message && <p role="alert">{message}</p>}
						<button type="button" onClick={() => finish(false)}>
							Cancelar
						</button>
					</fieldset>
				)}
			</section>
		</main>
	);
}
