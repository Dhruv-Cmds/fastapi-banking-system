import { useState } from "react";
import {
  BalanceDialog,
  CloseAccountDialog,
  OpenAccountDialog,
} from "../components/AccountDialogs";
import Icon from "../components/Icon";
import PageHeader from "../components/PageHeader";
import { Button, Card, Empty, LinkButton, Notice, Status } from "../components/ui";
import { isActive, money } from "../utils/format";

export default function Accounts({ accounts, opening, onChanged }) {
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState(null);

  const closeOpening = () => window.location.replace("#/accounts");

  function done(text) {
    setMessage(text);
    setDialog(null);
    if (opening) closeOpening();
    onChanged();
  }

  return (
    <>
      <PageHeader title="Accounts">
        <LinkButton href="#/accounts/new">
          <Icon name="plus" className="size-4" />
          Open an account
        </LinkButton>
      </PageHeader>

      <Notice kind="info" className="mb-4">
        {message}
      </Notice>

      <Card>
        {accounts.length === 0 && (
          <Empty title="No accounts yet">Accounts you open will be listed here.</Empty>
        )}
        <ul className="divide-y divide-line">
          {accounts.map((account) => (
            <li
              key={account.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4"
            >
              <div className="min-w-32">
                <p className="font-medium tabular-nums">{account.acc_no}</p>
                <Status value={account.status} />
              </div>
              <p className="text-lg font-semibold tabular-nums sm:ml-auto">
                {money(account.balance)}
              </p>
              {isActive(account) && (
                <div className="flex w-full gap-2 sm:w-auto">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setDialog({ type: "balance", account })}
                  >
                    Check with PIN
                  </Button>
                  <Button
                    variant="ghost"
                    className="flex-1"
                    disabled={Number(account.balance) !== 0}
                    title={
                      Number(account.balance) !== 0
                        ? "Withdraw or transfer the balance first"
                        : undefined
                    }
                    onClick={() => setDialog({ type: "close", account })}
                  >
                    Close
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
      {accounts.length > 0 && (
        <p className="mt-3 text-sm text-muted">
          An account can be closed once its balance is zero.
        </p>
      )}

      {opening && <OpenAccountDialog onClose={closeOpening} onDone={done} />}
      {dialog?.type === "balance" && (
        <BalanceDialog account={dialog.account} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === "close" && (
        <CloseAccountDialog
          account={dialog.account}
          onClose={() => setDialog(null)}
          onDone={done}
        />
      )}
    </>
  );
}
