import { useState } from "react";
import { getAllAccounts, getUsers } from "../api/adminApi";
import { CloseAccountDialog } from "../components/AccountDialogs";
import PageHeader from "../components/PageHeader";
import { Button, Card, Empty, Loading, Notice, Pager, Status, Tabs } from "../components/ui";
import { isActive, money } from "../utils/format";
import { useQuery } from "../utils/hooks";

const LIMIT = 50;

function Table({ columns, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead>
          <tr className="border-b border-line text-muted">
            {columns.map((c) => (
              <th
                key={c.label}
                scope="col"
                className={`px-5 py-3 font-medium ${c.right ? "text-right" : ""}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => (
                <td
                  key={c.label}
                  className={`h-14 px-5 tabular-nums ${c.right ? "text-right" : ""}`}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Admin({ onChanged }) {
  const [tab, setTab] = useState("users");
  const [skip, setSkip] = useState(0);
  const [closing, setClosing] = useState(null);
  const [message, setMessage] = useState(null);

  const { data, error, loading, reload } = useQuery(`${tab}-${skip}`, () =>
    tab === "users" ? getUsers(skip, LIMIT) : getAllAccounts(skip, LIMIT)
  );
  // /admin/users returns a plain list; /admin/accounts wraps it in { data }
  const rows = data && (tab === "users" ? data : data.data);

  const columns =
    tab === "users"
      ? [
          { label: "ID", cell: (u) => u.id },
          { label: "Name", cell: (u) => u.name },
          { label: "Username", cell: (u) => u.username },
          { label: "Role", cell: (u) => (u.role === "ADMIN" ? "Admin" : "User") },
          { label: "Status", cell: (u) => <Status value={u.status} /> },
        ]
      : [
          { label: "Account", cell: (a) => a.acc_no },
          { label: "Owner ID", cell: (a) => a.user_id },
          { label: "Status", cell: (a) => <Status value={a.status} /> },
          { label: "Balance", right: true, cell: (a) => money(a.balance) },
          {
            label: "Action",
            right: true,
            cell: (a) =>
              isActive(a) && (
                <Button
                  variant="ghost"
                  disabled={Number(a.balance) !== 0}
                  onClick={() => setClosing(a)}
                >
                  Close
                </Button>
              ),
          },
        ];

  return (
    <>
      <PageHeader title="Admin">
        <Tabs
          label="Admin view"
          items={[
            ["users", "Users"],
            ["accounts", "Accounts"],
          ]}
          value={tab}
          onChange={(next) => {
            setTab(next);
            setSkip(0);
            setMessage(null);
          }}
        />
      </PageHeader>
      <Notice kind="info" className="mb-4">
        {message}
      </Notice>
      <Card>
        {loading && <Loading />}
        {error && <Notice className="m-5">{error}</Notice>}
        {rows && (
          <>
            {rows.length ? <Table columns={columns} rows={rows} /> : <Empty title="Nothing here" />}
            <Pager skip={skip} limit={LIMIT} count={rows.length} onChange={setSkip} />
          </>
        )}
      </Card>
      {closing && (
        <CloseAccountDialog
          account={closing}
          onClose={() => setClosing(null)}
          onDone={(text) => {
            setMessage(text);
            setClosing(null);
            reload();
            onChanged();
          }}
        />
      )}
    </>
  );
}
