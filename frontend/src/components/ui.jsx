import { useEffect, useId, useRef } from "react";

const BUTTONS = {
  primary: "bg-ink text-surface hover:opacity-85",
  secondary: "border border-control bg-surface text-ink hover:bg-hover",
  ghost: "text-ink hover:bg-hover",
};

const buttonClass = (variant, className) =>
  `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-40 ${BUTTONS[variant]} ${className}`;

export function Button({ variant = "primary", className = "", type = "button", ...props }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function LinkButton({ variant = "primary", className = "", ...props }) {
  return <a className={buttonClass(variant, className)} {...props} />;
}

const CONTROL =
  "min-h-11 w-full rounded-lg border border-control bg-surface px-3 text-base text-ink placeholder:text-muted sm:text-sm";

export function Field({ label, hint, as = "input", className = "", ...props }) {
  const Control = as;
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <Control
        id={id}
        className={CONTROL}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Card({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-xl border border-line bg-surface ${className}`}>
      {title && (
        <header className="flex min-h-14 items-center justify-between gap-4 border-b border-line px-5 py-2">
          <h2 className="font-semibold">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

// Errors are inverted (solid) so they stand out without using colour.
export function Notice({ kind = "error", children, className = "" }) {
  if (!children) return null;
  const isError = kind === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={`rounded-lg px-4 py-3 text-sm ${
        isError ? "bg-ink text-surface" : "border border-ink bg-surface text-ink"
      } ${className}`}
    >
      {children}
    </p>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Loading() {
  return <p className="px-5 py-12 text-center text-sm text-muted">Loading…</p>;
}

export function Status({ value }) {
  const active = value === "ACTIVE";
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${active ? "" : "text-muted"}`}>
      <span
        className={`size-2 rounded-full border ${active ? "border-ink bg-ink" : "border-control"}`}
      />
      {active ? "Active" : "Closed"}
    </span>
  );
}

export function Tabs({ label, items, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-lg bg-hover p-1">
      {items.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`min-h-9 flex-1 rounded-md px-4 text-sm font-medium transition ${
            value === key ? "bg-ink text-surface" : "text-muted hover:text-ink"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function Pager({ skip, limit, count, onChange }) {
  if (skip === 0 && count < limit) return null;
  return (
    <div className="flex items-center justify-between border-t border-line px-5 py-3">
      <span className="text-sm text-muted">
        {count ? `${skip + 1}–${skip + count}` : "No more results"}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={skip === 0} onClick={() => onChange(skip - limit)}>
          Previous
        </Button>
        <Button variant="secondary" disabled={count < limit} onClick={() => onChange(skip + limit)}>
          Next
        </Button>
      </div>
    </div>
  );
}

// Rendered only while open; the native dialog handles focus trapping and Escape.
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-black/60"
    >
      <h2 id={titleId} className="mb-4 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
