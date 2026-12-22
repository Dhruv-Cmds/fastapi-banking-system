import { useState } from "react";
import { getTransactions } from "../api/accountApi";
import AccountSelect from "../components/AccountSelect";
import PageHeader from "../components/PageHeader";
import TransactionList from "../components/TransactionList";
import { Card, Empty, Loading, Notice, Pager } from "../components/ui";
import { useQuery } from "../utils/hooks";

const LIMIT = 20;

export default function Activity({ accounts, selected }) {
  // Closed accounts keep their history, so this page has its own selection.
  const [accountId, setAccountId] = useState(selected?.id ?? accounts[0]?.id);
  const [skip, setSkip] = useState(0);
  const account = accounts.find((a) => a.id === accountId);

  const { data, error, loading } = useQuery(account ? `${accountId}-${skip}` : null, () =>
    getTransactions(accountId, skip, LIMIT)
  );

  return (
    <>
      <PageHeader title="Activity" />
      {account && (
        <AccountSelect
          label="Account"
          className="mb-4 sm:max-w-xs"
          accounts={accounts}
          selected={account}
          onSelect={(id) => {
            setAccountId(id);
            setSkip(0);
          }}
        />
      )}
      <Card>
        {loading && <Loading />}
        {error && <Notice className="m-5">{error}</Notice>}
        {!account && <Empty title="No transactions yet">Open an account to get started.</Empty>}
        {data && (
          <>
            {data.data.length ? (
              <TransactionList
                transactions={data.data}
                accountId={accountId}
                accounts={accounts}
              />
            ) : (
              <Empty title={skip ? "No more transactions" : "No transactions yet"} />
            )}
            <Pager skip={skip} limit={LIMIT} count={data.data.length} onChange={setSkip} />
          </>
        )}
      </Card>
    </>
  );
}
