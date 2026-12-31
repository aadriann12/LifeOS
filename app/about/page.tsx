import { ArrowRight } from "lucide-react";
import { SignIn } from "../sign-in";
export default function About() {
	return (
		<main className="about auto">
			<div className="welcome">
				<div className="intro">
					<a className="brand" href="/">
						<img src="/icon.svg" width="36" alt="" />
						LifeOS
					</a>
					<h1>
						Tu día, <span>en un solo lugar.</span>
					</h1>
					<p>
						Organiza tus tareas, reserva tiempo para tus objetivos y sigue tus
						hábitos.
					</p>
				</div>
				<div className="accountSheet">
					<SignIn />
					<a className="tryDemo" href="/?demo=1">
						Probar sin cuenta <ArrowRight size={16} />
					</a>
				</div>
			</div>
			<div className="guide">
				<img className="guide-mascot" src="/mascot/18-editar.png" width="88" height="88" alt="" />
				<h2>De la idea al calendario</h2>
				<p>
					Escribe «Estudiar mañana a las 10:00», revisa la fecha y la duración y
					deja que LifeOS encuentre huecos para el resto de tus tareas.
				</p>
				<img
					className="shot"
					src="/dashboard.webp"
					alt="Panel de muestra de LifeOS"
					loading="lazy"
				/>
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
					<h3>Privacidad</h3>Los datos de la demo son visibles para quien
					utilice este navegador. No introduzcas datos sensibles. Las cuentas
					guardan su contenido en Supabase y admiten correo y contraseña o
					Google. Puedes exportar tus datos desde Configuración.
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
			</div>
		</main>
	);
}
