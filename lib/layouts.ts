import { z } from "zod";
export const widgets = [
	"task",
	"habit",
	"calendar",
	"focus",
	"goal",
	"due",
	"next",
	"summary",
] as const;
export type Widget = (typeof widgets)[number];
export const layout = z.object({
	id: z.string().min(1).max(40),
	name: z.string().trim().min(1).max(45),
	slots: z
		.array(
			z.object({
				id: z.enum(widgets),
				position: z.enum(["left", "right", "wide", "hidden"]),
			}),
		)
		.length(widgets.length)
		.refine((list) => new Set(list.map((s) => s.id)).size === widgets.length),
});
export type Layout = z.infer<typeof layout>;
export const defaultLayout: Layout = {
	id: "default",
	name: "LifeOS",
	slots: widgets.map((id, j) => ({
		id,
		position: j < 2 ? "left" : j < 4 ? "right" : "hidden",
	})),
};
