import { useState } from "react";

import { createAccount } from "../api/accountApi";

import "./panel.css";


export default function CreateAccount({ onDone }) {

  const [form, setForm] = useState({
    account_number: "",
    account_type: "savings",
    pin: "",
  });

  const [msg, setMsg] = useState(null);


  const set = (k) => (e) =>
    setForm((p) => ({
      ...p,
      [k]: e.target.value
    }));


  async function submit() {

    if (!form.account_number) return;

    try {

      await createAccount({
        acc_no: Number(form.account_number),
        balance: 0,
        pin: form.pin,
      });

      setMsg({
        text: "Account created!",
        type: "ok",
      });

      onDone();

    }

    catch (e) {
      const detail = e.response?.data?.detail;

      setMsg({
        text: Array.isArray(detail)
          ? detail.map((x) => x.msg).join(", ")
          : detail || "Failed to create.",
        type: "err",
      });
    }
  }


  return (
    <div className="panel">

      <p className="panelTitle">
        Open New Account
      </p>

      <div className="field">

        <label>Account Number</label>

        <input
          placeholder="Enter account number"
          value={form.account_number}
          onChange={set("account_number")}
        />

      </div>

      <div className="field">

        <label>Account Type</label>

        <select
          value={form.account_type}
          onChange={set("account_type")}
        >
          <option value="savings">
            Savings
          </option>

          <option value="checking">
            Checking
          </option>

        </select>

      </div>

      <div className="field">

        <label>PIN</label>

        <input
          type="password"
          placeholder="Enter PIN"
          value={form.pin}
          onChange={set("pin")}
        />
      </div>

      <button
        className="btn btn-primary"
        onClick={submit}
      >
        Create Account →
      </button>

      {msg && (
        <div className={`toast ${msg.type}`}>
          {msg.text}
        </div>
      )}

    </div>
  );
}