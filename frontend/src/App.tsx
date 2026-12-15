import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import SiteLayout from "./components/SiteLayout";
import AuthPage from "./pages/AuthPage";
import BookingsPage from "./pages/BookingsPage";
import DetailPage from "./pages/DetailPage";
import HomePage from "./pages/HomePage";
import HomesPage from "./pages/HomesPage";
import HostAddPage from "./pages/HostAddPage";
import HostBookingsPage from "./pages/HostBookingsPage";
import HostPage from "./pages/HostPage";
import ReservePage from "./pages/ReservePage";

export default function App() {
  return (
    <SiteLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/homes" element={<HomesPage />} />
        <Route path="/homes/:id" element={<DetailPage />} />
        <Route
          path="/favourites"
          element={
            <ProtectedRoute role="guest">
              <HomesPage favouritesOnly />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage register />} />
        <Route
          path="/reserve/:id"
          element={
            <ProtectedRoute role="guest">
              <ReservePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute role="guest">
              <BookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host"
          element={
            <ProtectedRoute role="host">
              <HostPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/add"
          element={
            <ProtectedRoute role="host">
              <HostAddPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/bookings"
          element={
            <ProtectedRoute role="host">
              <HostBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </SiteLayout>
  );
}
