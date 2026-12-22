import { useEffect, useState } from "react";
import { getAccounts } from "./api/accountApi";
import Shell from "./components/Shell";
import { Button, Loading, Notice } from "./components/ui";
import { isActive } from "./utils/format";
import { useQuery, useRoute } from "./utils/hooks";
import { clearSession, readSession } from "./utils/session";
import Accounts from "./pages/Accounts";
import Activity from "./pages/Activity";
import Admin from "./pages/Admin";
import Auth from "./pages/Auth";
import Overview from "./pages/Overview";
import Payments from "./pages/Payments";
import Settings from "./pages/Settings";

const PAGES = ["overview", "accounts", "payments", "activity", "settings", "admin"];

function Bank({ session, onSignOut }) {
  const [route, param] = useRoute();
  const [selectedId, setSelectedId] = useState(null);
  const { data: accounts, error, reload } = useQuery("accounts", getAccounts);

  const allowed = PAGES.includes(route) && (route !== "admin" || session.isAdmin);
  const page = allowed ? route : "overview";

  function content() {
    if (page === "settings") return <Settings session={session} />;
    if (page === "admin") return <Admin onChanged={reload} />;
    if (error) {
      return (
        <div className="space-y-4">
          <Notice>{error}</Notice>
          <Button variant="secondary" onClick={reload}>
            Try again
          </Button>
        </div>
      );
    }
    if (!accounts) return <Loading />;

    const active = accounts.filter(isActive);
    const selected = active.find((a) => a.id === selectedId) ?? active[0];
    const shared = { accounts, selected, onSelect: setSelectedId, onChanged: reload };

    if (page === "accounts") return <Accounts {...shared} opening={param === "new"} />;
    if (page === "payments") return <Payments {...shared} action={param} />;
    if (page === "activity") return <Activity {...shared} />;
    return <Overview {...shared} />;
  }

  return (
    <Shell session={session} page={page} onSignOut={onSignOut}>
      {content()}
    </Shell>
  );
}

export default function App() {
  const [session, setSession] = useState(readSession);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    function onExpired() {
      clearSession();
      setSession(null);
      setExpired(true);
    }
    window.addEventListener("session-expired", onExpired);
    return () => window.removeEventListener("session-expired", onExpired);
  }, []);

  if (!session) {
    return (
      <Auth
        expired={expired}
        onSignIn={(token) => {
          localStorage.setItem("token", token);
          setExpired(false);
          setSession(readSession());
        }}
      />
    );
  }

  return (
    <Bank
      session={session}
      onSignOut={() => {
        clearSession();
        window.location.hash = "";
        setSession(null);
      }}
    />
  );
}
