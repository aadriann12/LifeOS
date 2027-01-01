export const dynamic = "force-dynamic";
import { GeistSans } from "geist/font/sans";
import type { Viewport } from "next";
import "./styles.css";
import "./access.css";
import "./agenda.css";
export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	viewportFit: "cover",
	interactiveWidget: "resizes-content",
};
export const metadata = {
	title: "LifeOS · Espacio personal",
	description: "Organiza tareas, hábitos y tiempo en un solo lugar.",
	icons: { icon: "/icon.svg", apple: "/small.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="es" className={GeistSans.className}>
			<body>{children}</body>
		</html>
	);
}
