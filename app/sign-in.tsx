"use client";
import { useEffect, useState, useRef, type FormEvent } from "react";
import { Eye, EyeOff, Mail, LockKeyhole, ArrowRight } from "lucide-react";
import { blockedTransport, cloud } from "../lib/cloud";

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
	const heading = useRef<HTMLHeadingElement>(null);
	function select(next: Mode) {
		change(next);
		heading.current?.focus({ preventScroll: true });
		heading.current?.scrollIntoView({ block: "nearest" });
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
	if (blockedTransport && ready)
		return <p role="alert">Acceso bloqueado. Abre LifeOS mediante HTTPS.</p>;
	if (!cloud && !blockedTransport)
		return <p>El acceso privado requiere configurar Supabase.</p>;
	return (
		<section className="authPanel" aria-label="Cuenta personal">
			<h2 ref={heading} tabIndex={-1}>
				{headings[mode]}
			</h2>
			<form key={mode} onSubmit={submit} method="post">
				<fieldset disabled={!ready || busy}>
					{!reset && (
						<label>
							Correo electrónico
							<span className="authField">
								<Mail aria-hidden="true" />
								<input
									name="email"
									type="email"
									placeholder="tu@correo.com"
									autoCapitalize="none"
									spellCheck={false}
									autoComplete="username"
									required
									maxLength={254}
								/>
							</span>
						</label>
					)}
					{mode !== "forgot" && (
						<>
							<label htmlFor="password">Contraseña</label>
							<div className="authField passwordField">
								<LockKeyhole aria-hidden="true" />
								<input
									id="password"
									placeholder={
										mode === "login" ? "Tu contraseña" : "Mínimo 12 caracteres"
									}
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
					{mode === "login" && (
						<button
							className="forgotLink"
							type="button"
							onClick={() => select("forgot")}
						>
							¿Olvidaste tu contraseña?
						</button>
					)}
					{error && <p role="alert">{error}</p>}
					{notice && <p role="status">{notice}</p>}
					<button type="submit" className="primary">
						{busy
							? "Un momento…"
							: mode === "forgot"
								? "Enviar enlace"
								: reset
									? "Guardar contraseña"
									: headings[mode]}{" "}
						<ArrowRight aria-hidden="true" />
					</button>
					{mode === "login" ? (
						<>
							<div className="divider">o</div>
							<button type="button" className="outline" onClick={google}>
								<svg
									width="19"
									height="19"
									viewBox="0 0 24 24"
									aria-hidden="true"
								>
									<path
										fill="#4285F4"
										d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"
									/>
									<path
										fill="#34A853"
										d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84A11 11 0 0 0 12 23Z"
									/>
									<path
										fill="#FBBC05"
										d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.16a11 11 0 0 0 0 9.88Z"
									/>
									<path
										fill="#EA4335"
										d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.58 10.58 0 0 0 12 1a11 11 0 0 0-9.84 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"
									/>
								</svg>
								Continuar con Google
							</button>
							<p className="registerLink">
								¿No tienes cuenta?{" "}
								<button type="button" onClick={() => select("signup")}>
									Crear cuenta
								</button>
							</p>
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
