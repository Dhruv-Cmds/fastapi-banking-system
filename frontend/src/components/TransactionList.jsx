import { money } from "../utils/format";
import Icon from "./Icon";

// The API identifies the other side by internal account id, so only the
// user's own accounts can be shown by account number.
function describe(tx, accountId, accounts) {
  const incoming = tx.to_account_id === accountId;
  const otherId = incoming ? tx.from_account_id : tx.to_account_id;

  if (otherId === null) {
    return incoming
      ? { incoming, icon: "deposit", title: "Deposit" }
      : { incoming, icon: "withdraw", title: "Withdrawal" };
  }
  const own = accounts.find((a) => a.id === otherId);
  const party = own ? `your account ${own.acc_no}` : "another customer";
  return {
    incoming,
    icon: "transfer",
    title: incoming ? `Transfer from ${party}` : `Transfer to ${party}`,
  };
}

export default function TransactionList({ transactions, accountId, accounts }) {
  const newestFirst = [...transactions].sort((a, b) => b.id - a.id);
  return (
    <ul className="divide-y divide-line">
      {newestFirst.map((tx) => {
        const { incoming, icon, title } = describe(tx, accountId, accounts);
        return (
          <li key={tx.id} className="flex items-center gap-4 px-5 py-3.5">
            <span className="grid size-9 place-items-center rounded-full border border-line">
              <Icon name={icon} className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{title}</p>
              <p className="text-sm text-muted">Reference {tx.id}</p>
            </div>
            <p className={`text-sm tabular-nums ${incoming ? "font-semibold" : "text-muted"}`}>
              {incoming ? "+" : "−"}
              {money(tx.amount)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
