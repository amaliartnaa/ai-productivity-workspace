import { Dashboard } from "./dashboard";

// The protected layout holds this page back until the browser session loads.
export const instant = false;

export default function DashboardPage() {
  return <Dashboard />;
}
