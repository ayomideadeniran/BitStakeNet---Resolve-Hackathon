import "./App.css";
import { Route, Routes } from "react-router-dom";
import LoginComponent from "./pages/LoginComponent";
import SignupComponent from "./pages/SignupComponent";
import { AuthProvider } from "./contexts/AuthContext";
import VerificationComponent from "./pages/VerificationComponent";
import GoogleCallbackPage from "./pages/GoogleCallbackPage";
import { DashboardComponent } from "./pages/DashboardComponent";
import { Toaster } from "react-hot-toast";
import TwoFactorAuth from "./pages/TwoFactorAuth";
import LoginTwoFactorComponent from "./pages/LoginTwoFactorComponent";

function App() {
  return (
    <>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<LoginComponent />} />
          <Route path="/login" element={<LoginComponent />} />
          <Route path="/signup" element={<SignupComponent />} />
          <Route path="/verify-email" element={<VerificationComponent />} />
          <Route path="/two-factor-auth" element={<TwoFactorAuth />} />
          <Route path="/2fa" element={<LoginTwoFactorComponent />} />
          <Route
            path="/auth/google/callback"
            element={<GoogleCallbackPage />}
          />
          <Route path="/dashboard" element={<DashboardComponent />} />
        </Routes>
      </AuthProvider>
    </>
  );
}

export default App;
