import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import { MasterDataPage } from "@/features/data-master/pages/MasterDataPage";
import { SchedulerPage } from "@/features/scheduler/pages/SchedulerPage";
import { HistoryPage } from "@/features/history/pages/HistoryPage";

function App() {
  return (
    <Router>
      <DashboardLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/master" element={<MasterDataPage />} />
          <Route path="/scheduler" element={<SchedulerPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </DashboardLayout>
    </Router>
  );
}

export default App;
