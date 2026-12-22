import { useState } from "react";
import { checkBalance, closeAccount, createAccount } from "../api/accountApi";
import { errorMessage } from "../api/api";
import { accountNumberError, money } from "../utils/format";
import { Button, Field, Modal, Notice } from "./ui";

function Actions({ onClose, busy, label, busyLabel }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <Button variant="secondary" onClick={onClose}>
        Cancel
      </Button>
      <Button type="submit" disabled={busy}>
        {busy ? busyLabel : label}
      </Button>
    </div>
  );
}

export function OpenAccountDialog({ onClose, onDone }) {
  const [number, setNumber] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const problem =
      accountNumberError(number) || (/^\d{4}$/.test(pin) ? null : "The PIN must be 4 digits.");
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      const { data } = await createAccount({ acc_no: Number(number), pin });
      onDone(`Account ${data.acc_no} is open.`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title="Open an account" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field
          label="Account number"
          hint="Choose any number that isn't already taken."
          inputMode="numeric"
          autoComplete="off"
          value={number}
          onChange={(e) => setNumber(e.target.value.trim())}
        />
        <Field
          label="4-digit PIN"
          hint="You'll need this to check the balance by PIN."
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
        />
        <Notice>{error}</Notice>
        <Actions onClose={onClose} busy={busy} label="Open account" busyLabel="Opening…" />
      </form>
    </Modal>
  );
}

export function CloseAccountDialog({ account, onClose, onDone }) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await closeAccount(account.id);
      onDone(`Account ${account.acc_no} is closed.`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={`Close account ${account.acc_no}?`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-muted">
          A closed account can't be reopened or used for payments. Its history is kept.
        </p>
        <Notice>{error}</Notice>
        <Actions onClose={onClose} busy={busy} label="Close account" busyLabel="Closing…" />
      </form>
    </Modal>
  );
}

export function BalanceDialog({ account, onClose }) {
  const [pin, setPin] = useState("");
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    if (pin.length !== 4) {
      setError("Enter the 4-character PIN.");
      return;
    }
    setBusy(true);
    try {
      const { data } = await checkBalance(account.acc_no, pin);
      setBalance(data.balance);
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  }

  return (
    <Modal title={`Balance of account ${account.acc_no}`} onClose={onClose}>
      {balance !== null ? (
        <div className="space-y-4">
          <p className="text-3xl font-semibold tabular-nums">{money(balance)}</p>
          <p className="text-sm text-muted">
            This check can be up to 15 minutes behind. The accounts list is always current.
          </p>
          <div className="flex justify-end">
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field
            label="Account PIN"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          <Notice>{error}</Notice>
          <Actions onClose={onClose} busy={busy} label="Check balance" busyLabel="Checking…" />
        </form>
      )}
    </Modal>
  );
}
