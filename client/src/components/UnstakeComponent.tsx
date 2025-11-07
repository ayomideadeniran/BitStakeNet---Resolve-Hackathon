import React, { useState } from "react";
import toast from "react-hot-toast";
import { TwoFAModal } from "./TwoFAModal";

const AUTH_URL = "http://localhost:7777/auth";

export const UnstakeComponent: React.FC<{ onUnstakeSuccess?: () => void }> = ({
  onUnstakeSuccess,
}) => {
  const [unstakeAmount, setUnstakeAmount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);

  const handleVerifyToken = async (token: string) => {
    try {
      const authUser = localStorage.getItem("authUser");
      const accessToken = localStorage.getItem("accessToken");
      if (!authUser || !accessToken) throw new Error("User not logged in");

      const parsedUser = JSON.parse(authUser);
      const userId = parsedUser?.id;
      if (!userId) throw new Error("Missing user ID");

      const response = await fetch(`${AUTH_URL}/transacations/validate-2fa`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, token }),
      });

      const data = await response.json();
      if (!response.ok || !data.verified)
        throw new Error(data.message || "Invalid 2FA token");

      await performUnstake();
      setIs2FAModalOpen(false);
    } catch (err: any) {
      console.error("2FA validation error:", err);
      toast.error(err.message || "Invalid or expired 2FA token.");
      throw err;
    }
  };

  const performUnstake = async () => {
    if (unstakeAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setLoading(true);
    const loadingToastId = toast.loading("Processing unstake...");

    try {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) throw new Error("No access token found");

      const response = await fetch(`${AUTH_URL}/vault/unstake`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: unstakeAmount.toString() }),
      });

      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.message || `HTTP error! status: ${response.status}`
        );

      toast.dismiss(loadingToastId);
      toast.success(
        `Unstake completed successfully!\nTxHash:\n${
          result.data?.txHash || "N/A"
        }`,
        { duration: 10000 }
      );

      setUnstakeAmount(0);
      if (onUnstakeSuccess) onUnstakeSuccess();
    } catch (err) {
      console.error("Failed to unstake:", err);
      toast.dismiss(loadingToastId);
      toast.error("Unstake failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnstakeClick = () => {
    if (unstakeAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setIs2FAModalOpen(true);
  };

  return (
    <>
      <div className="bg-white border border-[#733F5C] rounded-xl shadow-md p-4 flex flex-col">
        <h3 className="font-semibold text-lg text-[#0D0D0D]">Unstake</h3>
        <input
          type="number"
          value={unstakeAmount}
          onChange={(e) => setUnstakeAmount(Number(e.target.value))}
          placeholder="Enter amount"
          className="mt-3 border border-[#733F5C] rounded-md px-3 py-2 focus:ring-2 focus:ring-[#F27D72] outline-none"
        />
        <button
          onClick={handleUnstakeClick}
          disabled={loading}
          className="mt-4 w-full bg-[#F27D72] text-white py-2 rounded-md hover:bg-[#e96a5f] transition disabled:opacity-50"
        >
          {loading ? "Unstaking..." : "Unstake"}
        </button>
      </div>

      <TwoFAModal
        isOpen={is2FAModalOpen}
        onClose={() => setIs2FAModalOpen(false)}
        onVerify={handleVerifyToken}
      />
    </>
  );
};
