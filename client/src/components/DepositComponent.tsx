import React, { useState } from "react";
import toast from "react-hot-toast";
import { TwoFAModal } from "./TwoFAModal"; // <-- import the modal

const AUTH_URL = "http://localhost:7777/auth";

export const DepositComponent: React.FC = () => {
  const [depositAmount, setDepositAmount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);

  /**
   * 🔐 Step 1: Validate user's 2FA token before performing the deposit
   */
  const handleVerifyToken = async (token: string) => {
    try {
      const authUser = localStorage.getItem("authUser");
      const accessToken = localStorage.getItem("accessToken");

      if (!authUser || !accessToken) throw new Error("User not logged in");

      const parsedUser = JSON.parse(authUser);
      const userId = parsedUser?.id;

      if (!userId) throw new Error("Missing user ID");

      const response = await fetch(
        `${AUTH_URL}/transacations/validate-2fa`, // 👈 correct route from your controller
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId, token }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.verified) {
        throw new Error(data.message || "Invalid 2FA token");
      }

      // ✅ 2FA successful → proceed with deposit
      await performDeposit();
      setIs2FAModalOpen(false);
    } catch (err: any) {
      console.error("2FA validation error:", err);
      toast.error(err.message || "Invalid or expired 2FA token.");
      throw err;
    }
  };

  /**
   * 💰 Step 2: Deposit execution logic (unchanged)
   */
  const performDeposit = async () => {
    if (!depositAmount || depositAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setLoading(true);
    const loadingToastId = toast.loading("Processing deposit...");

    try {
      const authUser = localStorage.getItem("authUser");
      const accessToken = localStorage.getItem("accessToken");

      if (!authUser || !accessToken) throw new Error("User not logged in");

      const parsedUser = JSON.parse(authUser);
      const userAddress = parsedUser?.walletAddress;
      const userId = parsedUser?.id;

      if (!userAddress) throw new Error("Wallet address not found");
      if (!userId) throw new Error("User ID not found");

      const cavosBody = {
        address: userAddress,
        calls: [
          {
            contractAddress:
              "0x04861ba938aed21f2cd7740acd3765ac4d2974783a3218367233de0153490cb6",
            entrypoint: "transfer",
            calldata: [
              "0x067e7be9b491602fffa2adcc7e5685d3bae5506cef9a5696c99763bf1b98aa2a",
              depositAmount.toString(),
              "0",
            ],
          },
        ],
        network: "sepolia",
      };

      // Cavos transaction
      const cavosResponse = await fetch(
        "https://services.cavos.xyz/api/v1/external/execute",
        {
          method: "POST",
          headers: {
            Authorization:
              "Bearer 4ee946e9a93ad20d0fa1070d8a3a55622ca08773f79efd9c29af3f9d81dbcb21",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(cavosBody),
        }
      );

      const cavosResult = await cavosResponse.json();

      if (!cavosResponse.ok) {
        throw new Error(cavosResult.message || "Deposit failed on Cavos");
      }

      // Backend update
      const backendResponse = await fetch(`${AUTH_URL}/deposit`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: depositAmount }),
      });

      const backendResult = await backendResponse.json();

      if (!backendResponse.ok) {
        throw new Error(
          backendResult.message || "Failed to update portfolio contract"
        );
      }

      toast.dismiss(loadingToastId);
      toast.success(
        `Deposit completed successfully!\nTxHash:\n${backendResult.data.txHash}`,
        { duration: 10000 }
      );
      setDepositAmount(0);
    } catch (err) {
      console.error("Deposit error:", err);
      toast.dismiss(loadingToastId);
      toast.error("Deposit failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧠 Step 3: Open modal before starting 2FA-secured transaction
   */
  const handleDepositClick = () => {
    if (!depositAmount || depositAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setIs2FAModalOpen(true);
  };

  return (
    <>
      <div className="bg-white border border-[#733F5C] rounded-xl shadow-md p-4 flex flex-col">
        <h3 className="font-semibold text-lg text-[#0D0D0D]">Deposit</h3>
        <input
          type="number"
          value={depositAmount}
          onChange={(e) => setDepositAmount(Number(e.target.value))}
          placeholder="Enter amount"
          className="mt-3 border border-[#733F5C] rounded-md px-3 py-2 focus:ring-2 focus:ring-[#F27D72] outline-none"
        />
        <button
          onClick={handleDepositClick}
          disabled={loading}
          className={`mt-4 w-full text-white py-2 rounded-md transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#F27D72] hover:bg-[#e96a5f]"
          }`}
        >
          {loading ? "Processing..." : "Deposit"}
        </button>
      </div>

      {/* 🔐 Two-Factor Authentication Modal */}
      <TwoFAModal
        isOpen={is2FAModalOpen}
        onClose={() => setIs2FAModalOpen(false)}
        onVerify={handleVerifyToken}
      />
    </>
  );
};
