// components/TwoFAModal.tsx
import React, { useState } from "react";

interface TwoFAModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (token: string) => Promise<void>;
}

export const TwoFAModal: React.FC<TwoFAModalProps> = ({
  isOpen,
  onClose,
  onVerify,
}) => {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleVerify = async () => {
    if (token.length !== 6) {
      setError("Enter a valid 6-digit token");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onVerify(token);
      setToken("");
      onClose();
    } catch (err: any) {
      setError(err.message || "Invalid token. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-sm">
        <h2 className="text-xl font-semibold text-[#0E1259] mb-3 text-center">
          2FA Verification Required
        </h2>
        <p className="text-sm text-gray-600 mb-4 text-center">
          Enter the 6-digit code from your authenticator app
        </p>
        <input
          type="text"
          value={token}
          maxLength={6}
          onChange={(e) => setToken(e.target.value.replace(/\D/g, ""))}
          className="w-full border border-[#733F5C] rounded-md px-4 py-2 text-center text-lg tracking-widest focus:ring-2 focus:ring-[#F27D72] outline-none"
          placeholder="123456"
        />
        {error && (
          <p className="text-[#F27D72] text-sm mt-2 text-center">{error}</p>
        )}
        <div className="flex gap-3 mt-4">
          <button
            onClick={handleVerify}
            disabled={loading}
            className="flex-1 bg-[#F27D72] text-white py-2 rounded-md hover:bg-[#e96a5f] transition font-semibold"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 transition font-semibold"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
