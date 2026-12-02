import { useEffect, useId, useRef, type ComponentProps, type PropsWithChildren, type ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-hover',
  ghost: 'text-ink-2 hover:bg-hover hover:text-ink',
  danger: 'border border-line-strong bg-surface text-danger hover:bg-red-50',
};

export const buttonClass = (variant: Variant = 'secondary', small = false) =>
  `inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    small ? 'h-8 px-3 text-sm' : 'h-10 px-4'
  } ${variants[variant]}`;

export const Button = ({
  variant = 'secondary',
  small = false,
  className = '',
  ...props
}: ComponentProps<'button'> & { variant?: Variant; small?: boolean }) => (
  <button type="button" className={`${buttonClass(variant, small)} ${className}`} {...props} />
);

const inputClass =
  'h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none';

/** A labelled input. Extra props go to the <input>. */
export const Field = ({ label, hint, className = '', ...props }: ComponentProps<'input'> & { label: string; hint?: string }) => {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
      {hint && <p className="text-xs text-ink-2">{hint}</p>}
    </div>
  );
};

export const TextArea = ({ label, ...props }: ComponentProps<'textarea'> & { label: string }) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <textarea id={id} rows={3} className={`${inputClass} h-auto py-2`} {...props} />
    </div>
  );
};

export const SelectField = ({
  label,
  options,
  ...props
}: ComponentProps<'select'> & { label: string; options: { value: string; label: string }[] }) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select id={id} className={inputClass} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export const Card = ({ className = '', ...props }: ComponentProps<'section'>) => (
  <section className={`rounded-xl border border-line bg-surface p-5 ${className}`} {...props} />
);

export const PageTitle = ({ title, children }: PropsWithChildren<{ title: string }>) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
    {children}
  </div>
);

export const Empty = ({ children }: PropsWithChildren) => (
  <p className="rounded-xl border border-dashed border-line-strong bg-surface px-5 py-8 text-center text-ink-2">{children}</p>
);

export const Loading = () => <p className="py-8 text-center text-ink-3" aria-busy="true">Loading…</p>;

export const ErrorNote = ({ children = 'Something went wrong loading this. Refresh to try again.' }: PropsWithChildren) => (
  <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-danger">
    {children}
  </p>
);

export const Notice = ({ children }: PropsWithChildren) => (
  <p role="status" className="rounded-lg bg-accent-soft px-4 py-3 text-accent">
    {children}
  </p>
);

/** A horizontal bar, 0–100%. */
export const Meter = ({ percent, tone = 'accent', label }: { percent: number; tone?: 'accent' | 'good' | 'danger'; label: string }) => (
  <div
    role="meter"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(percent)}
    className="h-2 w-full overflow-hidden rounded-full bg-hover"
  >
    <div
      className={`h-full rounded-full ${tone === 'good' ? 'bg-good' : tone === 'danger' ? 'bg-danger' : 'bg-accent'}`}
      style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
    />
  </div>
);

export const Dialog = ({
  open,
  title,
  onClose,
  children,
}: PropsWithChildren<{ open: boolean; title: string; onClose: () => void }>) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/30"
    >
      {open && (
        <div className="flex flex-col gap-4 p-5">
          <h2 className="text-lg font-semibold">{title}</h2>
          {children}
        </div>
      )}
    </dialog>
  );
};

export const Pill = ({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'accent' | 'good' }) => (
  <span
    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
      tone === 'accent' ? 'bg-accent-soft text-accent' : tone === 'good' ? 'bg-green-50 text-good' : 'bg-hover text-ink-2'
    }`}
  >
    {children}
  </span>
);
