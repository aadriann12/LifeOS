"use client";
import { SignIn } from "../sign-in";
export default function About() {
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
			<SignIn />
			<a className="primary" href="/?demo=1">
				Probar la demo local
			</a>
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
				navegador. Tu cuenta personal guarda los cambios en Supabase.
			</details>
			<footer>
				<h3>Privacidad</h3>Los datos de la demo son visibles para quien utilice
				este navegador. No introduzcas datos sensibles. Las cuentas guardan su
				contenido en Supabase y admiten correo y contraseña o Google. Puedes
				exportar tus datos desde Configuración.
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
