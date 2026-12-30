export const inputClass =
  "w-full border border-control bg-background px-3 py-2.5 aria-invalid:border-danger";

export function SubmitButton({ disabled, children }: { disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="inline-flex cursor-pointer items-center gap-3 self-start rounded-lg bg-white/90 p-0.5 pl-3 text-sm font-medium text-black transition-colors hover:bg-white disabled:cursor-default disabled:opacity-60"
    >
      {children}
      <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-background text-accent">
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m6 3.5 4.5 4.5L6 12.5" />
        </svg>
      </span>
    </button>
  );
}
