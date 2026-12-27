import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
export function Dialog({
	title,
	children,
	close,
}: {
	title: string;
	children: ReactNode;
	close: () => void;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		el.showModal();
		return () => el.close();
	}, []);
	return (
		<dialog ref={ref} aria-label={title} onCancel={close}>
			<section>
				<header>
					<h2>{title}</h2>
					<button type="button" aria-label="Cerrar / Close" onClick={close}>
						<X />
					</button>
				</header>
				{children}
			</section>
		</dialog>
	);
}
export function download(data: string, name: string) {
	const link = document.createElement("a");
	link.href = URL.createObjectURL(
		new Blob([data], { type: "text/plain;charset=utf-8" }),
	);
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
