import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "./../assets/logo.png";
import { useAuth } from "../contexts/AuthContext";

const AUTH_URL = "http://localhost:7777/auth";

const VerificationComponent: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Get OTP value
  const getOtpValue = () =>
    inputsRef.current.map((input) => input?.value || "").join("");

  // Handle typing
  const handleInput = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const value = e.target.value;

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    if (getOtpValue().length === 6) {
      verifyOtp();
    }
  };

  // Handle backspace
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (
      e.key === "Backspace" &&
      !inputsRef.current[index]?.value &&
      index > 0
    ) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").slice(0, 6);

    if (pasteData.length === 6) {
      pasteData.split("").forEach((char, idx) => {
        if (inputsRef.current[idx]) {
          inputsRef.current[idx]!.value = char;
        }
      });
      verifyOtp();
    }
  };

  const clearOtpFields = () => {
    inputsRef.current.forEach((input) => {
      if (input) input.value = "";
    });
    inputsRef.current[0]?.focus();
  };

  // Verify OTP with backend
  const verifyOtp = async () => {
    const otp = getOtpValue();
    if (otp.length !== 6) {
      setErrorMessage("Please enter a valid 6-digit code");
      return;
    }

    const userId = localStorage.getItem("signupUserId");
    const email = localStorage.getItem("signupEmail");
    const password = localStorage.getItem("signupPassword");

    if (!userId || !email || !password) {
      setErrorMessage("Missing signup credentials");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await fetch(`${AUTH_URL}/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, otp }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Verification failed");

      const loginResult = await login({
        identifier: email,
        password,
        rememberMe: true,
      });

      sessionStorage.removeItem("signupPassword");

      if (!loginResult.success) {
        setErrorMessage(
          loginResult.message || "Login after verification failed"
        );
        return;
      }

      setSuccessMessage(
        "Verification successful! You can now log in please..."
      );
      setTimeout(() => navigate("/two-factor-auth"), 1000);
    } catch (err: any) {
      setErrorMessage(err.message);
      clearOtpFields();
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP
  const resendOtp = async () => {
    const userEmail = localStorage.getItem("signupEmail");
    const userId = localStorage.getItem("signupUserId");

    if (!userEmail || !userId) return;

    try {
      const response = await fetch(`${AUTH_URL}/request-otp/verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, user_id: userId }),
      });

      if (!response.ok) throw new Error("Failed to resend code");

      setSuccessMessage("New verification code sent to your email.");
    } catch (err) {
      setErrorMessage("Failed to resend code. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <img
          className="mx-auto h-48 w-auto"
          src={logo}
          alt="BitStakeNet Logo"
        />
        <h2 className="mt-6 text-center text-3xl font-extrabold text-[#733F5C]">
          Verify Your Email
        </h2>
        <p className="mt-2 text-center text-sm text-[#0E1259] font-bold">
          Enter the 6-digit code sent to your email address
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#F2F2F2] py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-4">
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
              {errorMessage}
            </div>
          )}

          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              verifyOtp();
            }}
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Verification Code
              </label>
              <div className="flex justify-between space-x-2">
                {[0, 1, 2, 3, 4, 5].map((_, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength={1}
                    ref={(el) => {
                      inputsRef.current[index] = el;
                    }}
                    className="w-12 h-12 text-center text-xl font-bold border border-[#0E1259] rounded-md focus:border-[#F27D72]"
                    onChange={(e) => handleInput(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                  />
                ))}
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#F27D72] disabled:opacity-50"
              >
                {isLoading ? "Verifying..." : "Verify Email"}
              </button>
            </div>

            <div className="text-center">
              <p className="text-sm text-[#733F5C] font-bold">
                Didn't receive the code?
                <button
                  type="button"
                  onClick={resendOtp}
                  className="font-bold  text-[#F27D72] ml-1 bg-transparent border-none cursor-pointer"
                >
                  Resend code
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerificationComponent;
