import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "./../assets/logo.png";

const AUTH_URL = "http://localhost:7777/auth";

function LoginTwoFactorComponent() {
  const navigate = useNavigate();
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const getCodeValue = () =>
    inputsRef.current.map((input) => input?.value || "").join("");

  const handleInput = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const value = e.target.value;
    if (value && index < 5) inputsRef.current[index + 1]?.focus();
    if (getCodeValue().length === 6) verifyTwoFA();
  };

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

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").slice(0, 6);
    if (pasteData.length === 6) {
      pasteData.split("").forEach((char, idx) => {
        if (inputsRef.current[idx]) inputsRef.current[idx]!.value = char;
      });
      verifyTwoFA();
    }
  };

  const clearFields = () => {
    inputsRef.current.forEach((input) => {
      if (input) input.value = "";
    });
    inputsRef.current[0]?.focus();
  };

  const verifyTwoFA = async () => {
    const code = getCodeValue();
    if (code.length !== 6) {
      setErrorMessage("Please enter a valid 6-digit code");
      return;
    }

    const tempToken = localStorage.getItem("tempToken");
    if (!tempToken) {
      setErrorMessage("Missing temporary token. Please log in again.");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await fetch(`${AUTH_URL}/validate-2fa-onlogin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: code, tempToken }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Invalid 2FA code");

      localStorage.removeItem("tempToken");
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("authUser", JSON.stringify(data));

      setSuccessMessage("Two-factor authentication successful!");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err: any) {
      setErrorMessage(err.message || "Verification failed");
      clearFields();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[#F0F0F2]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <img
          className="mx-auto h-48 w-auto"
          src={logo}
          alt="BitStakeNet Logo"
        />
        <h2 className="mt-6 text-center text-3xl font-extrabold text-[#733F5C]">
          Two-Factor Authentication
        </h2>
        <p className="mt-2 text-center text-sm text-[#0E1259] font-bold">
          Enter the 6-digit code from your authenticator app
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#F2F2F2] py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-4 text-sm text-center">
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4 text-sm text-center">
              {errorMessage}
            </div>
          )}

          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              verifyTwoFA();
            }}
          >
            <div>
              <div className="flex justify-center gap-2">
                {[0, 1, 2, 3, 4, 5].map((_, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength={1}
                    ref={(el) => {
                      inputsRef.current[index] = el;
                    }}
                    className="w-12 h-12 text-center text-xl font-bold border border-[#733F5C] rounded-md focus:border-[#F27D72] bg-[#F0F0F2] text-[#0E1259]"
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
                className="w-full flex justify-center py-3 px-4 rounded-md shadow-sm text-sm font-medium text-white bg-[#F27D72] disabled:opacity-50"
              >
                {isLoading ? "Verifying..." : "Verify Code"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginTwoFactorComponent;
