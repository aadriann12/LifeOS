# Interface

Geist Sans, original mountain mark and deterministic lake illustration in lib/landscape.ts. Tokens live in app/styles.css. Use --card over --bg with --ink and --sub, --line for boundaries, --accent for primary controls and --soft for selected navigation. Verify contrast after accent changes. The default indigo is #6055e9.

Reuse article, header, .entry, .fields, .primary, .outline and Dialog. Main navigation collapses to bottom actions at 1000px. Below 740px dialogs become bottom sheets. Respect reduced motion. Provide explicit status selection for keyboard alternatives to drag. Ctrl/Cmd+K opens search. Escape closes native dialogs. WCAG AA has not been independently established.

Daily completion = completed tasks or checked occurrences divided by active tasks scheduled today. Empty lists show 0/0. Habits count checked occurrences among scheduled habits. Goal percentage uses explicit current/target when target is positive, otherwise linked completed tasks divided by linked tasks. The statistics view groups completed task states by scheduled date and sums recorded session minutes by assigned date. It does not infer actual completion timestamps.

Habit history counts scheduled occurrences in a rolling 365-day window. An unfinished current day leaves the previous streak intact until tomorrow. A pause hides a habit from active metrics. Pause intervals are not yet tracked as historical exceptions. The routine timer divides the estimated total equally between nonempty lines. A daily completion log is added when finishing the last step. Skipping the last step leaves that day unchanged.
