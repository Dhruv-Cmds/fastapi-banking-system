import { getTransactions } from "../api/accountApi";
import Icon from "../components/Icon";
import TransactionList from "../components/TransactionList";
import { Card, Empty, LinkButton, Loading, Notice } from "../components/ui";
import { isActive, money } from "../utils/format";
import { useQuery } from "../utils/hooks";

export default function Overview({ accounts, selected, onSelect }) {
  const active = accounts.filter(isActive);
  const total = active.reduce((sum, a) => sum + Math.round(a.balance * 100), 0) / 100;
  const recent = useQuery(selected ? `recent-${selected.id}` : null, () =>
    getTransactions(selected.id, 0, 5)
  );

  if (!active.length) {
    return (
      <Card>
        <Empty title="Open your first account">
          <p className="mb-5">You need an account before you can deposit or send money.</p>
          <LinkButton href="#/accounts/new">
            <Icon name="plus" className="size-4" />
            Open an account
          </LinkButton>
        </Empty>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-black p-6 text-white ring-1 ring-line sm:p-8">
        <h1 className="text-sm text-neutral-400">Total balance</h1>
        <p className="mt-2 text-4xl font-semibold tracking-tight break-words tabular-nums sm:text-5xl">
          {money(total)}
        </p>
        <div className="mt-8 grid grid-cols-3 gap-2 sm:flex">
          {["deposit", "withdraw", "transfer"].map((action) => (
            <a
              key={action}
              href={`#/payments/${action}`}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-neutral-600 px-3 text-sm font-medium capitalize outline-white transition first:border-white first:bg-white first:text-black hover:opacity-80 focus-visible:outline-white sm:px-5"
            >
              <Icon name={action} className="hidden size-4 sm:block" />
              {action}
            </a>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
        <Card title="Accounts">
          <ul className="p-2">
            {active.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  aria-pressed={a.id === selected?.id}
                  onClick={() => onSelect(a.id)}
                  className={`flex min-h-12 w-full items-center justify-between gap-4 rounded-lg px-3 text-sm transition hover:bg-hover ${
                    a.id === selected?.id ? "bg-hover font-semibold" : ""
                  }`}
                >
                  <span className="tabular-nums">{a.acc_no}</span>
                  <span className="tabular-nums">{money(a.balance)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title={`Recent activity on ${selected.acc_no}`}
          action={
            <a href="#/activity" className="text-sm font-medium underline underline-offset-4">
              View all
            </a>
          }
        >
          {recent.loading && <Loading />}
          {recent.error && <Notice className="m-5">{recent.error}</Notice>}
          {recent.data &&
            (recent.data.data.length ? (
              <TransactionList
                transactions={recent.data.data}
                accountId={selected.id}
                accounts={accounts}
              />
            ) : (
              <Empty title="No transactions yet">Make a deposit to get started.</Empty>
            ))}
        </Card>
      </div>
    </div>
  );
}
