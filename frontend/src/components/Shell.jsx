import { useState } from "react";
import Icon from "./Icon";

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <img src="/favicon.svg" alt="" className="size-8 rounded-lg ring-1 ring-line" />
      VaultX
    </span>
  );
}

function ThemeButton({ className, showLabel }) {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  function toggle() {
    document.documentElement.classList.toggle("dark", !dark);
    localStorage.setItem("theme", dark ? "light" : "dark");
    setDark(!dark);
  }

  const label = dark ? "Use white theme" : "Use black theme";
  return (
    <button type="button" onClick={toggle} aria-label={label} className={className}>
      <Icon name="theme" />
      {showLabel && label}
    </button>
  );
}

const NAV = [
  ["overview", "Overview"],
  ["accounts", "Accounts"],
  ["payments", "Payments"],
  ["activity", "Activity"],
  ["settings", "Settings"],
];

const ROW =
  "flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition";

export default function Shell({ session, page, onSignOut, children }) {
  const items = session.isAdmin ? [...NAV, ["admin", "Admin"]] : NAV;

  return (
    <div className="min-h-dvh lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-surface p-4 lg:flex">
        <div className="px-2 py-2">
          <Brand />
        </div>
        <nav aria-label="Main" className="mt-6 space-y-1">
          {items.map(([key, label]) => (
            <a
              key={key}
              href={`#/${key}`}
              aria-current={page === key ? "page" : undefined}
              className={`${ROW} ${
                page === key ? "bg-ink text-surface" : "text-muted hover:bg-hover hover:text-ink"
              }`}
            >
              <Icon name={key} />
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-line pt-4">
          <p className="truncate px-3 pb-2 text-sm">
            <span className="text-muted">Signed in as </span>
            <span className="font-medium">{session.username}</span>
          </p>
          <ThemeButton showLabel className={`${ROW} text-muted hover:bg-hover hover:text-ink`} />
          <button
            type="button"
            onClick={onSignOut}
            className={`${ROW} text-muted hover:bg-hover hover:text-ink`}
          >
            <Icon name="signout" />
            Sign out
          </button>
        </div>
      </aside>

      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
        <Brand />
        <div className="flex">
          <ThemeButton className="grid size-11 place-items-center rounded-lg hover:bg-hover" />
          <button
            type="button"
            aria-label="Sign out"
            onClick={onSignOut}
            className="grid size-11 place-items-center rounded-lg hover:bg-hover"
          >
            <Icon name="signout" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-8 lg:py-10">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {items.map(([key, label]) => (
          <a
            key={key}
            href={`#/${key}`}
            aria-current={page === key ? "page" : undefined}
            className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 border-t-2 text-[11px] font-medium ${
              page === key ? "border-ink text-ink" : "border-transparent text-muted"
            }`}
          >
            <Icon name={key} />
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
