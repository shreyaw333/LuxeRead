import { Routes, Route } from "react-router-dom";
import { DashboardPage } from "./pages/DashboardPage";
import { SubscribersPage } from "./pages/SubscribersPage";
import { MagazinesPage } from "./pages/MagazinesPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/subscribers" element={<SubscribersPage />} />
      <Route path="/magazines" element={<MagazinesPage />} />
    </Routes>
  );
}
