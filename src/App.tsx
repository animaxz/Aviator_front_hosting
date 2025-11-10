import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// ✅ Correct imports (no file extension needed in TS)
import Index from "./pages/Index";
import LiveDashboard from "./pages/LiveDashboard";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Main Momentum Dashboard */}
          <Route path="/" element={<Index />} />

          {/* Optional: live visual dashboard (you can expand later) */}
          <Route path="/live" element={<LiveDashboard />} />

          {/* Optional fallback route (for 404) */}
          <Route path="*" element={<div className="text-center mt-20 text-gray-400 text-xl">404 - Page Not Found</div>} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
