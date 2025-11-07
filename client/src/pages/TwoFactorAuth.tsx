import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import logo from "./../assets/lock.png";

const AUTH_URL = "http://localhost:7777/auth";

const TwoFactorSettings: React.FC = () => {
  const { authUser, setAuthUser, login } = useAuth();
  const navigate = useNavigate();

  const [is2FAEnabled, setIs2FAEnabled] = useState<boolean>(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [tokenVerified, setTokenVerified] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const tokenInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (authUser?.twofaRequired) setIs2FAEnabled(true);
  }, [authUser]);

  const enableTwoFactor = async () => {
    if (!authUser?.id)
      return setError("User ID not found. Please log in again.");
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${AUTH_URL}/enable-2fa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: authUser.id }),
      });
      if (!res.ok) throw new Error("Failed to enable 2FA");
      const data = await res.json();
      setQrCode(data.qrcode);
      setTokenVerified(null);
      setTimeout(() => tokenInputRef.current?.focus(), 100);
    } catch (err: any) {
      setError(err.message || "Failed to enable 2FA");
    } finally {
      setLoading(false);
    }
  };

  const disableTwoFactor = async () => {
    if (!authUser?.id)
      return setError("User ID not found. Please log in again.");
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${AUTH_URL}/disable-2fa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: authUser.id }),
      });
      if (!res.ok) throw new Error("Failed to disable 2FA");
      await res.json();
      setIs2FAEnabled(false);
      setQrCode(null);
      setToken("");
      setTokenVerified(null);
      setAuthUser({ ...authUser!, twofaRequired: false });
    } catch (err: any) {
      setError(err.message || "Failed to disable 2FA");
    } finally {
      setLoading(false);
    }
  };

  const validateToken = async () => {
    if (!authUser?.id)
      return setError("User ID not found. Please log in again.");
    if (token.length !== 6) return setError("Enter a valid 6-digit token");
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const res = await fetch(`${AUTH_URL}/validate-2fa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: authUser.id, token }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setTokenVerified(false);
        return;
      }

      setTokenVerified(true);
      setIs2FAEnabled(true);
      setQrCode(null);
      setToken("");
      setAuthUser({ ...authUser!, twofaRequired: true });

      const loginResult = await login({
        identifier: authUser.email ?? "",
        password: localStorage.getItem("signupPassword") ?? "",
        rememberMe: true,
      });

      if (!loginResult.success) {
        setError(loginResult.message || "Auto-login failed after verification");
        return;
      }

      setSuccessMessage("2FA verified successfully! Redirecting...");
      setTimeout(() => navigate("/dashboard"), 5000);
    } catch (err: any) {
      setError(err.message || "Token validation failed");
      setTokenVerified(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-12 bg-gradient-to-b from-[#F2F2F2] to-[#EDEDED] text-center">
      <img
        src={logo}
        alt="Security Icon"
        className="h-28 w-auto mb-8 animate-bounce drop-shadow-lg"
      />
      <div className="w-full max-w-xl px-6">
        <h2 className="text-4xl font-extrabold text-[#0E1259] mb-3 tracking-wide">
          Total Security, Total Peace 🔐
        </h2>
        <p className="text-[#733F5C] mb-4 text-lg font-medium">
          Protect your crypto like a pro — activate Two-Factor Authentication!
        </p>
        <p className="text-sm text-[#0E1259] mb-8 leading-relaxed">
          In the world of <span className="font-semibold">Web3 staking</span>,
          your keys are your kingdom. Even one leak can mean a total loss.
          Enabling <span className="text-[#F27D72] font-semibold">2FA</span>{" "}
          ensures no one can touch your assets — not even the sneakiest hacker
          from the dark side of the blockchain. Let’s keep your digital vault as
          unbreakable as Starknet’s core. 🛡️
        </p>

        <div className="bg-[#F2F2F2] p-8 rounded-2xl shadow-lg border border-[#0D0D0D] space-y-6 transform hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold text-[#0E1259] text-lg">2FA Status</p>
              <p className="text-sm text-[#733F5C]">
                {is2FAEnabled ? "Enabled 🎉" : "Currently disabled ⚠️"}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={is2FAEnabled}
                onChange={(e) =>
                  e.target.checked ? enableTwoFactor() : disableTwoFactor()
                }
              />
              <div className="w-14 h-7 bg-[#0D0D0D] rounded-full peer peer-checked:bg-[#733F5C] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#F2F2F2] after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:after:translate-x-full shadow-md"></div>
            </label>
          </div>

          {qrCode && (
            <div className="bg-[#733F5C]/20 p-6 rounded-xl border border-[#0D0D0D] space-y-4 shadow-md animate-fadeIn">
              <p className="text-sm text-[#0E1259] font-medium">
                Scan the QR code below with your authenticator app:
              </p>
              <img
                src={qrCode}
                alt="2FA QR Code"
                className="mx-auto mb-4 w-48 h-48 object-contain rounded-lg shadow-lg"
              />
              <input
                ref={tokenInputRef}
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit code"
                className="w-full px-4 py-3 border border-[#0D0D0D] rounded-lg text-[#0E1259] text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-[#733F5C] shadow-inner"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/, ""))}
              />
              <button
                onClick={validateToken}
                disabled={loading}
                className="w-full bg-[#F27D72] text-white py-3 rounded-xl hover:bg-[#733F5C] font-semibold transition-all shadow-md hover:shadow-lg"
              >
                {loading ? "Verifying..." : "Verify Token"}
              </button>

              {tokenVerified === true && (
                <div className="bg-[#F2F2F2] border border-[#0D0D0D] text-[#0E1259] px-3 py-2 rounded-lg text-sm text-center animate-pulse">
                  Token verified successfully! ✅
                </div>
              )}
              {tokenVerified === false && (
                <div className="bg-[#F2F2F2] border border-[#0D0D0D] text-[#733F5C] px-3 py-2 rounded-lg text-sm text-center animate-shake">
                  Invalid token. Try again! ❌
                </div>
              )}
            </div>
          )}

          {successMessage && (
            <div className="bg-[#F2F2F2] border border-[#0D0D0D] text-green-700 px-3 py-2 rounded-lg text-sm text-center animate-pulse">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="bg-[#F2F2F2] border border-[#0D0D0D] text-[#733F5C] px-3 py-2 rounded-lg text-sm text-center animate-shake">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TwoFactorSettings;
