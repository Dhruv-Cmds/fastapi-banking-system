import { useState } from "react";
import { errorMessage } from "../api/api";
import { updateProfile } from "../api/authApi";
import PageHeader from "../components/PageHeader";
import { Button, Card, Field, Notice } from "../components/ui";

function UpdateForm({ title, label, field, minLength, maxLength, success, ...inputProps }) {
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const next = field === "name" ? value.trim() : value;
    if (next.length < minLength) {
      setNotice({
        kind: "error",
        text: `${label} needs at least ${minLength} character${minLength > 1 ? "s" : ""}.`,
      });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const { data } = await updateProfile({ [field]: next });
      setNotice({ kind: "info", text: success(data) });
      setValue("");
    } catch (err) {
      setNotice({ kind: "error", text: errorMessage(err) });
    }
    setBusy(false);
  }

  return (
    <Card title={title}>
      <form onSubmit={submit} noValidate className="space-y-4 p-5">
        <Field
          label={label}
          maxLength={maxLength}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          {...inputProps}
        />
        <Notice kind={notice?.kind}>{notice?.text}</Notice>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </form>
    </Card>
  );
}

export default function Settings({ session }) {
  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Settings" />
      <p className="mb-4 text-sm text-muted">
        Username: <span className="font-medium text-ink">{session.username}</span>
      </p>
      <div className="space-y-6">
        <UpdateForm
          title="Change name"
          label="New name"
          field="name"
          minLength={1}
          maxLength={50}
          autoComplete="name"
          success={(user) => `Your name is now ${user.name}.`}
        />
        <UpdateForm
          title="Change password"
          label="New password"
          field="password"
          type="password"
          minLength={4}
          maxLength={72}
          autoComplete="new-password"
          success={() => "Your password was changed."}
        />
      </div>
    </div>
  );
}
