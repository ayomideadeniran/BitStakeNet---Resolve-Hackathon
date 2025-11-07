import React, { useState } from "react";
import logo from "./../assets/logo.png";
import { useNavigate } from "react-router-dom";

const AUTH_URL = "http://localhost:7777/auth";

const SignupComponent: React.FC = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const navigate = useNavigate();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    setErrors({ ...errors, [e.target.id]: "" });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.username) newErrors.username = "Username is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    setSuccessMessage("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${AUTH_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          username: formData.username,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setGeneralError(data.message || "Something went wrong");
      } else {
        localStorage.setItem("signupEmail", data.email);
        localStorage.setItem("signupUserId", data.user_id);
        localStorage.setItem("signupPassword", formData.password);

        await fetch(`${AUTH_URL}/request-otp/verification`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: data.email,
            user_id: data.user_id,
          }),
        });

        setSuccessMessage(
          "Account created successfully Check your email for the verification code."
        );

        setTimeout(() => {
          navigate("/verify-email");
        }, 1500);
      }
    } catch (error: any) {
      setGeneralError(error.message || "Network error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4">
      <div className="bg-[#F2F2F2] p-6 rounded-md w-full max-w-md shadow-md border border-[#733F5C]">
        <div className="flex justify-center items-center mb-4">
          <img src={logo} alt="BitStakeNet Logo" className="w-20 h-auto" />
        </div>

        <h2 className="text-center font-bold mb-2 text-xl text-[#0D0D0D]">
          Create Your Account
        </h2>
        <p className="text-center text-[#733F5C] text-sm mb-4 font-bold">
          Join the BitStakeNet community
        </p>

        <form className="space-y-3" onSubmit={handleSubmit} noValidate>
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium mb-1 text-[#0D0D0D]"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              className={`w-full px-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-[#733F5C] focus:border-transparent ${
                errors.username ? "border-red-500" : "border-[#733F5C]"
              }`}
            />
            {errors.username && (
              <small className="text-red-500 text-xs">{errors.username}</small>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium mb-1 text-[#0D0D0D]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-[#733F5C] focus:border-transparent ${
                errors.email ? "border-red-500" : "border-[#733F5C]"
              }`}
            />
            {errors.email && (
              <small className="text-red-500 text-xs">{errors.email}</small>
            )}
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
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-2 py-1.5 border rounded-md text-sm pr-8 focus:ring-2 focus:ring-[#733F5C] focus:border-transparent ${
                  errors.password ? "border-red-500" : "border-[#733F5C]"
                }`}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-2 flex items-center text-[#0E1259] text-xs"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
            {errors.password && (
              <small className="text-red-500 text-xs">{errors.password}</small>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium mb-1 text-[#0D0D0D]"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full px-2 py-1.5 border rounded-md text-sm pr-8 focus:ring-2 focus:ring-[#733F5C] focus:border-transparent ${
                  errors.confirmPassword ? "border-red-500" : "border-[#733F5C]"
                }`}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-2 flex items-center text-[#0E1259] text-xs"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? "🙈" : "👁️"}
              </button>
            </div>
            {errors.confirmPassword && (
              <small className="text-red-500 text-xs">
                {errors.confirmPassword}
              </small>
            )}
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
            {!isLoading ? "Create Account" : "Processing..."}
          </button>

          <div className="text-center text-xs mt-3 text-[#0D0D0D]">
            Already have an account?{" "}
            <a
              href="/login"
              className="font-bold text-[#F27D72] hover:underline"
            >
              Sign in instead
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupComponent;
