export const dynamic = "force-dynamic";
import { GeistSans } from "geist/font/sans";
import "./styles.css";
export const metadata = {
	title: "LifeOS · Espacio personal",
	description: "Organiza tareas, hábitos y tiempo en un solo lugar.",
	icons: { icon: "/icon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="es" className={GeistSans.className}>
			<body>{children}</body>
		</html>
	);
}
