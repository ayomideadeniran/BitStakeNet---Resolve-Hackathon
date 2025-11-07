import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import logo from "./../assets/logo.png";

const LoginComponent = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setGeneralError("");
    setSuccessMessage("");

    const form = e.currentTarget;
    const formData = {
      identifier: (form.querySelector("#identifier") as HTMLInputElement).value,
      password: (form.querySelector("#password") as HTMLInputElement).value,
      rememberMe:
        (form.querySelector("#rememberMe") as HTMLInputElement)?.checked ||
        false,
    };

    const result = await login(formData);

    if (!result.success) {
      setGeneralError(result.message || "Login failed");
    } else if (result.message === "2FA required") {
      navigate("/2fa");
    } else {
      setSuccessMessage("Login successful!");
      setTimeout(() => navigate("/dashboard"), 1000);
    }

    setIsLoading(false);
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4">
      <div className="bg-[#F2F2F2] p-6 rounded-md w-full max-w-sm shadow-md border border-[#733F5C]">
        <div className="flex justify-center items-center mb-4">
          <img src={logo} alt="BitStakeNet Logo" className="w-20 h-auto" />
        </div>

        <h2 className="text-center font-bold mb-4 text-xl text-[#0D0D0D]">
          Sign in to BitStakeNet
        </h2>

        <form className="space-y-3" onSubmit={handleSubmit} noValidate>
          <div>
            <label
              htmlFor="identifier"
              className="block text-sm font-medium mb-1 text-[#0D0D0D]"
            >
              Email
            </label>
            <input
              id="identifier"
              type="email"
              className="w-full px-2 py-1.5 border border-[#733F5C] rounded-md text-sm focus:ring-2 focus:ring-[#733F5C] focus:border-transparent"
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium mb-1 text-[#0D0D0D]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="w-full px-2 py-1.5 border border-[#733F5C] rounded-md text-sm pr-8 focus:ring-2 focus:ring-[#733F5C] focus:border-transparent"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 pr-2 flex items-center text-[#0E1259] text-xs"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5">
              <input
                type="checkbox"
                id="rememberMe"
                className="h-3.5 w-3.5 accent-[#733F5C]"
              />
              <label htmlFor="rememberMe" className="text-xs text-[#0D0D0D]">
                Remember me
              </label>
            </div>
            <a
              href="/forgot-password"
              className="text-xs font-bold text-[#F27D72] hover:underline"
            >
              Forgot password?
            </a>
          </div>

          {successMessage && (
            <div className="w-full p-2 rounded-md text-center font-medium text-xs mb-3 bg-green-100 border border-green-300 text-green-700">
              {successMessage}
            </div>
          )}
          {generalError && (
            <div className="w-full p-2 rounded-md text-center font-medium text-xs mb-3 bg-red-100 border border-red-300 text-red-700">
              {generalError}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#F27D72] text-white py-2 rounded-md text-sm disabled:opacity-60 disabled:cursor-not-allowed hover:bg-[#e96a5f] transition-colors"
          >
            {!isLoading ? "Login" : "Signing In..."}
          </button>

          <div className="text-center text-xs mt-3 text-[#0D0D0D]">
            Not registered?{" "}
            <a
              href="/signup"
              className="font-bold text-[#F27D72] hover:underline"
            >
              Sign up
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginComponent;
