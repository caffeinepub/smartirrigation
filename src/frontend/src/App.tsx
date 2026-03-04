import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import type { FieldId } from "./backend.d";
import Alerts from "./components/Alerts";
import Dashboard from "./components/Dashboard";
import Fields from "./components/Fields";
import IrrigationLog from "./components/IrrigationLog";
import Layout from "./components/Layout";
import LoginPage from "./components/LoginPage";
import Recommendations from "./components/Recommendations";
import Schedule from "./components/Schedule";
import Sensors from "./components/Sensors";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

export type Page =
  | "dashboard"
  | "fields"
  | "sensors"
  | "schedule"
  | "log"
  | "alerts"
  | "recommendations";

function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [selectedFieldId, setSelectedFieldId] = useState<FieldId | null>(null);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LoginPage />
        <Toaster position="top-left" richColors />
      </>
    );
  }

  const navigateToField = (fieldId: FieldId, page: Page) => {
    setSelectedFieldId(fieldId);
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return (
          <Dashboard
            onNavigateToField={navigateToField}
            onNavigate={setCurrentPage}
          />
        );
      case "fields":
        return <Fields onOpenField={(id) => navigateToField(id, "sensors")} />;
      case "sensors":
        return (
          <Sensors
            selectedFieldId={selectedFieldId}
            onSelectField={setSelectedFieldId}
          />
        );
      case "schedule":
        return (
          <Schedule
            selectedFieldId={selectedFieldId}
            onSelectField={setSelectedFieldId}
          />
        );
      case "log":
        return (
          <IrrigationLog
            selectedFieldId={selectedFieldId}
            onSelectField={setSelectedFieldId}
          />
        );
      case "alerts":
        return <Alerts />;
      case "recommendations":
        return (
          <Recommendations
            selectedFieldId={selectedFieldId}
            onSelectField={setSelectedFieldId}
          />
        );
      default:
        return (
          <Dashboard
            onNavigateToField={navigateToField}
            onNavigate={setCurrentPage}
          />
        );
    }
  };

  return (
    <>
      <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
        {renderPage()}
      </Layout>
      <Toaster position="top-left" richColors />
    </>
  );
}

export default App;
