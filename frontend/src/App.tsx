import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CustomerApp } from "./pages/CustomerApp";
import { StaffDashboard } from "./pages/StaffDashboard";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CustomerApp />} />
          <Route path="/staff/*" element={<StaffDashboard />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
