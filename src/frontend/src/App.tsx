import { HalalApp } from "./HalalApp";

// Legacy type export for unused old components (prevents TypeScript errors)
export type Page =
  | "dashboard"
  | "fields"
  | "sensors"
  | "schedule"
  | "log"
  | "alerts"
  | "recommendations";

function App() {
  return <HalalApp />;
}

export default App;
