const PATHS = {
  overview: "M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5",
  accounts: "M3 6.5h18v11H3zM3 10.5h18",
  payments: "M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4",
  activity: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  admin: "M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z",
  settings: "M4 7h9m4 0h3M4 17h3m4 0h9M15 5v4M9 15v4",
  deposit: "M12 4v14m-6-6 6 6 6-6",
  withdraw: "M12 20V6m-6 6 6-6 6 6",
  transfer: "M5 12h14m-6-6 6 6-6 6",
  plus: "M12 5v14M5 12h14",
  signout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  theme: "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18",
};

export default function Icon({ name, className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
