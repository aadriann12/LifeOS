"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { cloud } from "../lib/cloud";

const headings = {
	login: "Iniciar sesión",
	signup: "Crear cuenta",
	forgot: "Recuperar contraseña",
	reset: "Nueva contraseña",
};
type Mode = keyof typeof headings;
export function SignIn({ recovery = false }: { recovery?: boolean }) {
	const [mode, change] = useState<Mode>(recovery ? "reset" : "login");
	const [busy, wait] = useState(false);
	const [ready, setReady] = useState(false);
	useEffect(() => setReady(true), []);
	const [visible, reveal] = useState(false);
	const [notice, inform] = useState("");
	const [error, fail] = useState("");
	const reset = mode === "reset";
	function select(next: Mode) {
		change(next);
		inform("");
		fail("");
		reveal(false);
	}
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!cloud || busy) return;
		const form = event.currentTarget;
		const fields = new FormData(form);
		const email = String(fields.get("email") ?? "").trim();
		const password = String(fields.get("password") ?? "");
		fail("");
		inform("");
		if ((mode === "signup" || reset) && password !== fields.get("confirm")) {
			fail("Las contraseñas no coinciden.");
			return;
		}
		wait(true);
		const redirectTo = location.origin + "/access";
		try {
			if (mode === "forgot") {
				const { error } = await cloud.auth.resetPasswordForEmail(email, {
					redirectTo,
				});
				if (error) throw error;
				inform(
					"Si existe una cuenta, recibirás un enlace. Ábrelo en este navegador para elegir otra contraseña.",
				);
				return;
			}
			if (reset) {
				const { error } = await cloud.auth.updateUser({ password });
				if (error) throw error;
				await cloud.auth.signOut({ scope: "others" });
			} else {
				const { data, error } =
					mode === "signup"
						? await cloud.auth.signUp({
								email,
								password,
								options: { emailRedirectTo: redirectTo },
							})
						: await cloud.auth.signInWithPassword({ email, password });
				if (error) throw error;
				if (!data.session) {
					form.reset();
					select("login");
					inform(
						"Revisa tu correo y la carpeta de spam. Abre el enlace de confirmación en este navegador. Si ya tienes cuenta, inicia sesión.",
					);
					return;
				}
			}
			location.replace("/access");
		} catch (e) {
			const code = e instanceof Error && "code" in e ? e.code : "";
			if (code === "email_not_confirmed")
				fail("Confirma tu correo antes de iniciar sesión.");
			else if (code === "invalid_credentials")
				fail("Correo o contraseña incorrectos.");
			else if (code === "weak_password" || code === "same_password")
				fail("Elige una contraseña distinta y más segura.");
			else if (
				code === "over_email_send_rate_limit" ||
				code === "over_request_rate_limit"
			)
				fail(
					"Se ha alcanzado el límite de intentos. Espera antes de volver a probar.",
				);
			else
				fail(
					"No se pudo completar la solicitud. Comprueba tu conexión e inténtalo de nuevo.",
				);
		} finally {
			wait(false);
		}
	}
	async function google() {
		if (!cloud) return;
		wait(true);
		fail("");
		inform("");
		try {
			const { error } = await cloud.auth.signInWithOAuth({
				provider: "google",
				options: { redirectTo: location.origin + "/access" },
			});
			if (error) throw error;
		} catch {
			wait(false);
			fail("No se pudo conectar con Google. Vuelve a intentarlo.");
		}
	}
	if (!cloud) return <p>El acceso privado requiere configurar Supabase.</p>;
	return (
		<section className="authPanel" aria-label="Cuenta personal">
			<h2>{headings[mode]}</h2>
			<form key={mode} onSubmit={submit} method="post">
				<fieldset disabled={!ready || busy}>
					{!reset && (
						<label>
							Correo electrónico
							<input
								name="email"
								type="email"
								autoComplete="username"
								required
								maxLength={254}
							/>
						</label>
					)}
					{mode !== "forgot" && (
						<>
							<label htmlFor="password">Contraseña</label>
							<div className="passwordField">
								<input
									id="password"
									name="password"
									type={visible ? "text" : "password"}
									autoComplete={
										mode === "login" ? "current-password" : "new-password"
									}
									required
									minLength={mode === "login" ? 1 : 12}
								/>
								<button
									type="button"
									onClick={() => reveal(!visible)}
									aria-label={
										visible ? "Ocultar contraseña" : "Mostrar contraseña"
									}
								>
									{visible ? <EyeOff /> : <Eye />}
								</button>
							</div>
							{mode !== "login" && (
								<>
									<small>Usa al menos 12 caracteres.</small>
									<label>
										Confirmar contraseña
										<input
											type={visible ? "text" : "password"}
											name="confirm"
											required
											autoComplete="new-password"
										/>
									</label>
								</>
							)}
						</>
					)}
					{error && <p role="alert">{error}</p>}
					{notice && <p role="status">{notice}</p>}
					<button type="submit" className="primary">
						<KeyRound />
						{busy
							? "Un momento…"
							: mode === "forgot"
								? "Enviar enlace"
								: reset
									? "Guardar contraseña"
									: headings[mode]}
					</button>
					{mode === "login" ? (
						<>
							<button type="button" onClick={() => select("forgot")}>
								¿Olvidaste tu contraseña?
							</button>
							<button
								type="button"
								className="outline"
								onClick={() => select("signup")}
							>
								Crear cuenta
							</button>
							<button type="button" className="outline" onClick={google}>
								Continuar con Google
							</button>
						</>
					) : (
						!reset && (
							<button type="button" onClick={() => select("login")}>
								Volver al inicio de sesión
							</button>
						)
					)}
				</fieldset>
			</form>
		</section>
	);
}
