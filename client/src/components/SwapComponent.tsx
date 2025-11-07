import React, { useState, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import toast from "react-hot-toast";
import { TwoFAModal } from "./TwoFAModal";

const AUTH_URL = "http://localhost:7777/auth";

export const SwapComponent: React.FC = () => {
  const [satsAmount, setSatsAmount] = useState<number>(0);
  const [swapInvoice, setSwapInvoice] = useState<string | null>(null);
  const [swapId, setSwapId] = useState<string | null>(null);
  const [swapStatus, setSwapStatus] = useState<string | null>(null);
  const [loadingSwap, setLoadingSwap] = useState<boolean>(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startPolling = (id: string) => {
    if (pollingRef.current) clearInterval(pollingRef.current);

    pollingRef.current = setInterval(async () => {
      try {
        const response = await fetch(`${AUTH_URL}/${id}/status`);
        if (!response.ok) throw new Error("Failed to fetch swap status");

        const result = await response.json();
        const currentStatus = result.status || result.data?.status;

        setSwapStatus(currentStatus);

        if (currentStatus === "PAID") {
          clearInterval(pollingRef.current!);
          pollingRef.current = null;
          setSwapInvoice(null);
          setSwapId(null);
          toast.success("Swap completed successfully! 🎉");
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 5000);
  };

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

      await performSwap();
      setIs2FAModalOpen(false);
    } catch (err: any) {
      console.error("2FA validation error:", err);
      toast.error(err.message || "Invalid or expired 2FA token.");
      throw err;
    }
  };

  const performSwap = async () => {
    if (!satsAmount || satsAmount <= 0)
      return toast.error("Please enter a valid sats amount");

    setLoadingSwap(true);
    setSwapStatus(null);

    try {
      const accessToken = localStorage.getItem("accessToken");

      const response = await fetch(`${AUTH_URL}/lightning-to-starknet`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sats: satsAmount }),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();

      setSwapInvoice(data.invoice);
      setSwapId(data.swapId);
      setSwapStatus("WAITING_FOR_PAYMENT");
      setSatsAmount(0);

      toast.success("Invoice generated! Please complete payment ⚡");
      startPolling(data.swapId);
    } catch (err) {
      console.error("Swap failed:", err);
      toast.error("Swap failed. Please try again.");
    } finally {
      setLoadingSwap(false);
    }
  };

  const handleSwapClick = () => {
    if (!satsAmount || satsAmount <= 0)
      return toast.error("Please enter a valid sats amount");
    setIs2FAModalOpen(true);
  };

  return (
    <>
      <div className="bg-white border border-[#733F5C] rounded-xl shadow-md p-4 flex flex-col">
        <h3 className="font-semibold text-lg text-[#0D0D0D]">
          Bitcoin L1 → Starknet L2
        </h3>

        <input
          type="number"
          value={satsAmount}
          onChange={(e) => setSatsAmount(Number(e.target.value))}
          placeholder="Enter sats amount"
          className="mt-3 border border-[#733F5C] rounded-md px-3 py-2 focus:ring-2 focus:ring-[#F27D72] outline-none"
        />

        <button
          onClick={handleSwapClick}
          disabled={loadingSwap}
          className="mt-4 w-full bg-[#F27D72] text-white py-2 rounded-md hover:bg-[#e96a5f] transition"
        >
          {loadingSwap ? "Processing..." : "To Starknet"}
        </button>

        {swapInvoice && swapStatus !== "PAID" && (
          <div className="mt-4 p-4 bg-[#F2F2F2] border border-[#733F5C] rounded-md">
            <div className="mb-4 p-3 bg-[#FDE9E7] border border-[#F27D72] rounded-lg text-center shadow-sm">
              <p className="text-lg font-semibold text-[#0D0D0D]">
                ⚡ Complete Your Payment
              </p>
              <p className="mt-2 text-sm text-[#733F5C] font-medium">
                Copy the invoice below and pay it using your Lightning wallet,
                <br />
                or simply scan the QR code for instant payment.
              </p>
            </div>

            <div className="text-left">
              <p className="font-semibold text-sm text-[#0D0D0D] break-all">
                Swap ID:{" "}
                <span className="font-normal text-gray-800">{swapId}</span>
              </p>

              <p className="mt-3 text-sm text-[#0D0D0D] break-all">
                <span className="font-semibold">Invoice:</span>
                <br />
                <span className="font-normal text-gray-800">{swapInvoice}</span>
              </p>
            </div>

            <div className="flex justify-center mt-4">
              <QRCodeCanvas
                value={swapInvoice}
                size={120}
                bgColor="#FFFFFF"
                fgColor="#000000"
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="mt-4 text-center text-sm text-gray-700 font-medium">
              Status:{" "}
              <span
                className={
                  swapStatus === "PAID"
                    ? "text-green-600 font-semibold"
                    : "text-orange-500 font-semibold"
                }
              >
                {swapStatus || "WAITING_FOR_PAYMENT"}
              </span>
            </div>
          </div>
        )}
      </div>

      <TwoFAModal
        isOpen={is2FAModalOpen}
        onClose={() => setIs2FAModalOpen(false)}
        onVerify={handleVerifyToken}
      />
    </>
  );
};
