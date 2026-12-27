# Scheduling contract

Inputs are local YYYY-MM-DD values and minute offsets, an IANA zone, enabled weekdays, one daily availability window and a 5–80 percent reserve (default 15). The UI starts at the next minute. Planning spans today or seven consecutive dates. Skips days with changed midnight offsets. Estimates use 30 minutes unless edited.

Rank = 10 × priority (0–4) + max(0, 25 − 4 × days until deadline) if a deadline exists + 5 for a parent link. Sort descending. This is a task ordering heuristic. No score is assigned to people.

1. Select pending nonrepeating tasks within the horizon. Keep timed work fixed unless reflow includes future tasks. Never move events. Mark busy minutes including overnight spill, recurring events and all-day events. Conflicts count additional reservations per occupied minute.
2. Free capacity excludes busy minutes. Limit work to floor(capacity × (100 − reserve) / 100). At each gap, take the highest ranked eligible whole task. Require its dependency done or allocated earlier, planned date reached, deadline not passed and duration within gap and remaining capacity. Leave five minutes after allocations. Displayed free minutes include pauses and reserve.
3. Preview blocks and unplaced tasks. If reflow cannot preserve an existing timed task, withdraw the entire proposal. Apply changes only after confirmation. The undo button restores the previous snapshot until another edit or reload.

Limitations include greedy placement, a single prerequisite, no split tasks, no learned history, no multi-window availability or multi-plan history. Existing timed prerequisites are conservatively treated as unfinished. Repeating tasks without a time require manual placement. Location currently filters What now only. Spanish capture uses regex matching and explicit preview. Monthly dates skip missing calendar days.

## Mode adjustments
- Balanced defaults to the base weights. Flexible gives 10 extra points to tasks up to 30 minutes and reserves at least 30 percent.
- Focus gives 15 extra points to tasks of at least 45 minutes and leaves 15-minute breaks. Deadline triples the deadline component.
- Light reserves at least half the capacity and gives 8 points per energy level below 3. Custom uses a 5–80 percent slider.
- Energy is a hard ceiling in all modes. Optional travel padding reserves the chosen time on both sides of timed events. User settings hold one reversible plan with old and new date/time pairs. Reversal refuses mismatched task schedules and keeps other fields intact. Check new fixed events before restoring.
