// Developer A - Interactive slot picker (used in DoctorProfile and passed to Dev B's BookingForm)
import EmptyState from '../common/EmptyState.jsx';

export default function SlotPicker({
  slots = [],
  selectedSlot = null,
  onSelectSlot,
}) {
  if (!slots.length) {
    return (
      <EmptyState
        title="No slots for this date"
        description="The doctor is on leave or not scheduled to work on this day. Try another date."
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>Select an available time slot</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#090d16]" />
            Available
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-slate-800" />
            Booked
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map((slot) => {
          const isSelected = selectedSlot?.startTime === slot.startTime;
          return (
            <button
              key={slot.startTime}
              type="button"
              disabled={!slot.isAvailable}
              onClick={() => onSelectSlot?.(slot)}
              className={`px-2.5 py-2 rounded-lg border text-xs font-semibold tabular-nums transition-all ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                  : slot.isAvailable
                    ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090d16] text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 hover:text-emerald-600 dark:hover:text-emerald-400'
                    : 'cursor-not-allowed border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/50 text-slate-400 dark:text-slate-600 line-through'
              }`}
            >
              {slot.startTime}
            </button>
          );
        })}
      </div>
    </div>
  );
}
