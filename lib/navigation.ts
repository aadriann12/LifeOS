import {House,Sun,Inbox,CalendarDays,SquareCheckBig,Target,FolderClosed,Repeat2,ListChecks,NotebookPen,Timer,ChartNoAxesCombined,LayoutGrid,Settings,Layers,BookOpen,Heart,Dumbbell,Wallet,Archive,Trash2,Lightbulb,CalendarPlus,Clock3} from 'lucide-react'
export const nav={
home:[House,'Inicio','Home'],today:[Sun,'Hoy','Today'],inbox:[Inbox,'Bandeja de entrada','Inbox'],calendar:[CalendarDays,'Calendario','Calendar'],
task:[SquareCheckBig,'Tareas','Tasks'],goal:[Target,'Objetivos','Goals'],project:[FolderClosed,'Proyectos','Projects'],habit:[Repeat2,'Hábitos','Habits'],routine:[ListChecks,'Rutinas','Routines'],note:[NotebookPen,'Notas','Notes'],focus:[Timer,'Enfoque','Focus'],stats:[ChartNoAxesCombined,'Estadísticas','Statistics'],more:[LayoutGrid,'Más módulos','More modules'],settings:[Settings,'Configuración','Settings'],
area:[Layers,'Áreas de vida','Life areas'],study:[BookOpen,'Estudios','Study'],journal:[Heart,'Diario','Journal'],workout:[Dumbbell,'Actividad física','Exercise'],money:[Wallet,'Finanzas','Finances'],template:[Archive,'Plantillas','Templates'],trash:[Trash2,'Papelera','Trash'],idea:[Lightbulb,'Ideas','Ideas'],event:[CalendarPlus,'Eventos','Events'],session:[Clock3,'Sesiones','Sessions']
} as const
export type Page=keyof typeof nav
export const pages=Object.keys(nav) as Page[]
export type Translate=(es:string,en:string)=>string
