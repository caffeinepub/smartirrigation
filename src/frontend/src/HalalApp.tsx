import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { AdminPage } from "./components/halal/AdminPage";
import { ChecklistPage } from "./components/halal/ChecklistPage";
import { HalalFooter } from "./components/halal/HalalFooter";
import { HalalNav } from "./components/halal/HalalNav";
import { HomePage } from "./components/halal/HomePage";
import { SearchPage } from "./components/halal/SearchPage";

export type HalalPage = "home" | "search" | "checklist" | "admin";

export function HalalApp() {
  const [currentPage, setCurrentPage] = useState<HalalPage>("home");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchQuery = (query: string) => {
    setSearchQuery(query);
  };

  const handleNavigate = (page: HalalPage) => {
    setCurrentPage(page);
    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return (
          <HomePage
            onNavigate={handleNavigate}
            onSearchQuery={handleSearchQuery}
          />
        );
      case "search":
        return <SearchPage initialQuery={searchQuery} />;
      case "checklist":
        return <ChecklistPage />;
      case "admin":
        return <AdminPage />;
      default:
        return (
          <HomePage
            onNavigate={handleNavigate}
            onSearchQuery={handleSearchQuery}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <HalalNav currentPage={currentPage} onNavigate={handleNavigate} />
      <div className="flex-1">{renderPage()}</div>
      <HalalFooter />
      <Toaster position="top-left" richColors />
    </div>
  );
}
