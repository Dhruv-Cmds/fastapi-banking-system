import { useState } from "react";
import { depositMoney, transferMoney, withdrawMoney } from "../api/accountApi";
import { errorMessage } from "../api/api";
import AccountSelect from "../components/AccountSelect";
import PageHeader from "../components/PageHeader";
import { Button, Card, Empty, Field, LinkButton, Notice, Tabs } from "../components/ui";
import { accountNumberError, amountError, isActive, LIMITS, money } from "../utils/format";

const QUICK = [500, 1000, 5000, 10000];

const ACTIONS = {
  deposit: { tab: "Deposit", account: "Deposit to", submit: "Deposit" },
  withdraw: { tab: "Withdraw", account: "Withdraw from", submit: "Withdraw" },
  transfer: { tab: "Transfer", account: "Transfer from", submit: "Send" },
};

function PaymentForm({ action, accounts, selected, onSelect, onChanged }) {
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const { account: accountLabel, submit: submitLabel } = ACTIONS[action];

  function validate() {
    if (action === "transfer") {
      const problem = accountNumberError(recipient);
      if (problem) return problem;
      if (Number(recipient) === selected.acc_no) return "Choose a different account to send to.";
    }
    const problem = amountError(amount, LIMITS[action]);
    if (problem) return problem;
    if (action !== "deposit" && Number(amount) > Number(selected.balance)) {
      return `This account only has ${money(selected.balance)}.`;
    }
    return null;
  }

  async function submit(e) {
    e.preventDefault();
    const problem = validate();
    setNotice(problem && { kind: "error", text: problem });
    if (problem) return;

    setBusy(true);
    try {
      let text;
      // Amounts go as strings so the backend parses them as exact decimals.
      if (action === "deposit") {
        await depositMoney(selected.id, amount);
        text = `Deposited ${money(amount)} to ${selected.acc_no}.`;
      } else if (action === "withdraw") {
        await withdrawMoney(selected.id, amount);
        text = `Withdrew ${money(amount)} from ${selected.acc_no}.`;
      } else {
        await transferMoney({
          from_account_id: selected.id,
          to_account_no: Number(recipient),
          amount,
        });
        text = `Sent ${money(amount)} to account ${recipient}.`;
      }
      setNotice({ kind: "info", text });
      setAmount("");
      setRecipient("");
      onChanged();
    } catch (err) {
      setNotice({ kind: "error", text: errorMessage(err) });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 space-y-5">
      <AccountSelect
        label={accountLabel}
        accounts={accounts}
        selected={selected}
        onSelect={onSelect}
      />
      {action === "transfer" && (
        <Field
          label="Recipient's account number"
          inputMode="numeric"
          autoComplete="off"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value.trim())}
        />
      )}
      <div>
        <Field
          label="Amount (₹)"
          hint={`Up to ${money(LIMITS[action])} at a time.`}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value.trim())}
        />
        <div className="mt-3 grid grid-cols-4 gap-2">
          {QUICK.map((q) => (
            <Button
              key={q}
              variant="secondary"
              className="px-1! tabular-nums"
              onClick={() => setAmount(String(q))}
            >
              ₹{q.toLocaleString("en-IN")}
            </Button>
          ))}
        </div>
      </div>
      <Notice kind={notice?.kind}>{notice?.text}</Notice>
      <Button type="submit" disabled={busy} className="min-h-11 w-full">
        {busy ? "Processing…" : submitLabel}
      </Button>
    </form>
  );
}

export default function Payments({ action, accounts, selected, onSelect, onChanged }) {
  const current = ACTIONS[action] ? action : "deposit";
  const active = accounts.filter(isActive);

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Payments" />
      <Card>
        {active.length ? (
          <div className="p-5 sm:p-6">
            <Tabs
              label="Payment type"
              items={Object.entries(ACTIONS).map(([key, a]) => [key, a.tab])}
              value={current}
              onChange={(key) => window.location.replace(`#/payments/${key}`)}
            />
            <PaymentForm
              key={current}
              action={current}
              accounts={active}
              selected={selected}
              onSelect={onSelect}
              onChanged={onChanged}
            />
          </div>
        ) : (
          <Empty title="No active account">
            <p className="mb-5">Open an account to start moving money.</p>
            <LinkButton href="#/accounts/new">Open an account</LinkButton>
          </Empty>
        )}
      </Card>
    </div>
  );
}
