import React, { useState } from "react";
import toast from "react-hot-toast";
import { TwoFAModal } from "./TwoFAModal";

const AUTH_URL = "http://localhost:7777/auth";

export const LightningStarknetComponent: React.FC = () => {
  const [bolt11, setBolt11] = useState<string>("");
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

      if (!response.ok || !data.verified) {
        throw new Error(data.message || "Invalid 2FA token");
      }

      await performTransaction();
      setIs2FAModalOpen(false);
    } catch (err: any) {
      console.error("2FA validation error:", err);
      toast.error(err.message || "Invalid or expired 2FA token.");
      throw err;
    }
  };

  const performTransaction = async () => {
    if (!bolt11 || !bolt11.startsWith("ln")) {
      toast.error("Enter a valid BOLT11 Lightning invoice");
      return;
    }

    setLoading(true);
    const loadingToastId = toast.loading("Processing transaction...");

    try {
      const authUser = localStorage.getItem("authUser");
      const accessToken = localStorage.getItem("accessToken");

      if (!authUser || !accessToken) throw new Error("User not logged in");

      const parsedUser = JSON.parse(authUser);
      const userAddress = parsedUser?.walletAddress;
      const userId = parsedUser?.id;

      if (!userAddress) throw new Error("Wallet address not found");
      if (!userId) throw new Error("User ID not found");

      const decodeResponse = await fetch(`${AUTH_URL}/decode-invoice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoice: bolt11 }),
      });

      const decodeResult = await decodeResponse.json();

      if (!decodeResponse.ok || !decodeResult.success) {
        throw new Error(decodeResult.error || "Failed to decode invoice");
      }

      const sats = decodeResult.data.satoshis;
      if (!sats || sats <= 0)
        throw new Error("Invoice does not specify a valid amount");

      const cavosBody = {
        address: userAddress,
        calls: [
          {
            contractAddress:
              "0x04861ba938aed21f2cd7740acd3765ac4d2974783a3218367233de0153490cb6",
            entrypoint: "transfer",
            calldata: [
              "0x02f02356893365d8fc0f91663a0dae38a3f2690b616026bc52d1d4c126e008e7",
              sats.toString(),
              "0",
            ],
          },
        ],
        network: "sepolia",
      };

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
        throw new Error(cavosResult.message || "Transaction failed on Cavos");
      }

      const backendResponse = await fetch(`${AUTH_URL}/starknet-to-lightning`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bolt11 }),
      });

      const backendResult = await backendResponse.json();

      if (!backendResponse.ok) {
        throw new Error(
          backendResult.message || "Failed to update portfolio contract"
        );
      }

      toast.dismiss(loadingToastId);
      toast.success(`Transaction completed successfully!`, { duration: 10000 });
      setBolt11("");
    } catch (err) {
      console.error("Transaction error:", err);
      toast.dismiss(loadingToastId);
      toast.error("Transaction failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionClick = () => {
    if (!bolt11 || !bolt11.startsWith("ln")) {
      toast.error("Enter a valid BOLT11 Lightning invoice");
      return;
    }
    setIs2FAModalOpen(true);
  };

  return (
    <>
      <div className="bg-white border border-[#733F5C] rounded-xl shadow-md p-4 flex flex-col">
        <h3 className="font-semibold text-lg text-[#0D0D0D]">
          Starknet L2 → Bitcoin L1
        </h3>

        <textarea
          value={bolt11}
          onChange={(e) => setBolt11(e.target.value.trim())}
          placeholder="Enter your BOLT11 Lightning invoice"
          rows={3}
          className="mt-3 border border-[#733F5C] rounded-md px-3 py-2 focus:ring-2 focus:ring-[#F27D72] outline-none text-sm resize-none"
        />

        <button
          onClick={handleTransactionClick}
          disabled={loading}
          className="mt-4 w-full bg-[#F27D72] text-white py-2 rounded-md hover:bg-[#e96a5f] transition"
        >
          {loading ? "Processing..." : "To BTC"}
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
