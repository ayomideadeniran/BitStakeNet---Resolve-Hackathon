import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const GoogleCallbackPage = () => {
  const navigate = useNavigate();
  const { setAuthUser, setIsLoggedIn } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get("accessToken");
    const refreshToken = params.get("refreshToken");
    const id = params.get("id");
    const name = params.get("name");
    const twofaRequired = params.get("twofaRequired");
    const tempToken = params.get("tempToken");

    if (twofaRequired && tempToken) {
      localStorage.setItem("tempToken", tempToken);
      navigate("/2fa");
      return;
    }

    if (accessToken && refreshToken && id && name) {
      const user = { id, name, accessToken, refreshToken };
      setAuthUser(user);
      setIsLoggedIn(true);
      localStorage.setItem("authUser", JSON.stringify(user));
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  }, [navigate, setAuthUser, setIsLoggedIn]);

  return <p className="text-center mt-20 text-gray-600">Signing you in...</p>;
};

export default GoogleCallbackPage;
