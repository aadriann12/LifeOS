"use client";
import { cloud } from "../../lib/cloud";
import { useState } from "react";
export default function About() {
	const [error, setError] = useState("");
	const [signingIn, setSigningIn] = useState(false);
	async function signIn() {
		if (!cloud) return;
		setError("");
		setSigningIn(true);
		try {
			const { error } = await cloud.auth.signInWithOAuth({
				provider: "google",
				options: { redirectTo: location.origin + "/access" },
			});
			if (error) throw error;
		} catch {
			setError("No se pudo conectar con Google. Vuelve a intentarlo.");
			setSigningIn(false);
		}
	}
	return (
		<main className="about">
			<a className="brand" href="/">
				<img src="/icon.svg" width="36" alt="" />
				LifeOS
			</a>
			<h1>Tu día, en un solo lugar.</h1>
			<p>
				Convierte ideas en tareas, encuentra huecos entre reuniones y reserva
				tiempo para tus objetivos.
			</p>
			<div className="row">
				<a className="primary" href="/">
					Probar la demo
				</a>
				{cloud ? (
					<button
						type="button"
						className="outline"
						disabled={signingIn}
						onClick={signIn}
					>
						{signingIn ? "Conectando…" : "Continuar con Google"}
					</button>
				) : (
					<span>Acceso con Google sin configurar</span>
				)}
			</div>
			<p role="alert">{error}</p>
			<img
				className="shot"
				src="/dashboard.webp"
				alt="Panel de muestra de LifeOS"
			/>
			<h2>De la idea al calendario</h2>
			<p>
				1. Escribe «Estudiar mañana a las 10:00». 2. Revisa la fecha y duración.
				3. Organiza los pendientes alrededor de tus compromisos.
			</p>
			<h2>Preguntas frecuentes</h2>
			<details>
				<summary>¿Para quién es?</summary>Para organizar clases, proyectos de
				trabajo o hábitos personales. Puedes ocultar secciones desde
				Configuración.
			</details>
			<details>
				<summary>¿Necesito una cuenta?</summary>La demo se guarda en este
				navegador. Las cuentas usan Google y Supabase por separado.
			</details>
			<footer>
				<h3>Privacidad</h3>Los datos de la demo son visibles para quien utilice
				este navegador. No introduzcas datos sensibles. Las cuentas guardan su
				contenido en Supabase y usan Google para iniciar sesión. Puedes exportar
				tus datos desde Configuración.
				<h3>Términos de uso</h3>Versión experimental. Conserva copias propias.
				No introduzcas credenciales ni datos bancarios.
				<p>
					{process.env.NEXT_PUBLIC_REPOSITORY_URL && (
						<a href={process.env.NEXT_PUBLIC_REPOSITORY_URL}>GitHub</a>
					)}{" "}
					{process.env.NEXT_PUBLIC_CONTACT && (
						<a href={"mailto:" + process.env.NEXT_PUBLIC_CONTACT}>Contacto</a>
					)}
				</p>
				LifeOS
			</footer>
		</main>
	);
}
