import { isActive, money } from "../utils/format";
import { Field } from "./ui";

export default function AccountSelect({ label, accounts, selected, onSelect, className }) {
  return (
    <Field
      as="select"
      label={label}
      className={className}
      value={selected?.id ?? ""}
      onChange={(e) => onSelect(Number(e.target.value))}
    >
      {accounts.map((a) => (
        <option key={a.id} value={a.id}>
          {a.acc_no} · {isActive(a) ? money(a.balance) : "Closed"}
        </option>
      ))}
    </Field>
  );
}
