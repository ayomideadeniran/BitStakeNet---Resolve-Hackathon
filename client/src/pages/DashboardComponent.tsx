import React, { useState, useEffect } from "react";
import { SwapComponent } from "../components/SwapComponent";
import { DepositComponent } from "../components/DepositComponent";
import { StakeComponent } from "../components/StakeComponent";
import { WithdrawComponent } from "../components/WithdrawComponent";
import { UnstakeComponent } from "../components/UnstakeComponent";
import { LightningStarknetComponent } from "../components/LightningStarknetComponent";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import logo from "./../assets/logo.png";

export const DashboardComponent: React.FC = () => {
  const [onchainBalance, setOnchainBalance] = useState<number>(0);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [stakedBalance, setStakedBalance] = useState<number>(0);

  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const fetchOnchainBalance = async () => {
    try {
      const accessToken = localStorage.getItem("accessToken");
      const authUser = localStorage.getItem("authUser");

      if (!authUser) return;
      const parsedUser = JSON.parse(authUser);
      const userAddress = parsedUser?.walletAddress;
      if (!userAddress) return;

      const tokenAddress =
        "0x04861ba938aed21f2cd7740acd3765ac4d2974783a3218367233de0153490cb6"; // WBTC token

      const response = await fetch("http://localhost:7777/auth/wbtc-balance", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tokenAddress, userAddress }),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const result = await response.json();
      if (result?.success && result.data) {
        const sats = Number(result.data.raw);
        setOnchainBalance(sats / 1e8);
      }
    } catch (err) {
      console.error("Failed to fetch onchain balance:", err);
    }
  };

  const fetchVaultBalance = async () => {
    try {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) return;

      const response = await fetch("http://localhost:7777/auth/vault/balance", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();

      if (result?.success && result?.walletBalance !== undefined) {
        const sats = Number(result.walletBalance);
        setWalletBalance(sats / 1e8);
      }
    } catch (err) {
      console.error("Failed to fetch vault wallet balance:", err);
    }
  };

  useEffect(() => {
    const fetchBalances = async () => {
      await fetchOnchainBalance();
      await fetchVaultBalance();

      try {
        const accessToken = localStorage.getItem("accessToken");
        if (!accessToken) return;

        const response = await fetch(
          "http://localhost:7777/auth/vault/staked/balance",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        const result = await response.json();

        if (result?.success && result?.stakedBalance !== undefined) {
          const sats = BigInt(result.stakedBalance);
          setStakedBalance(Number(sats) / 1e8);
        }
      } catch (err) {
        console.error("Failed to fetch staked balance:", err);
      }
    };

    fetchBalances();
    const interval = setInterval(fetchBalances, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleClaimRewards = () => {};

  return (
    <div className="min-h-screen bg-[#F2F2F2]">
      {/* 🔐 Sleek Navbar */}
      <nav className="flex justify-between items-center px-6 py-3 bg-[#0D0D0D] shadow-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <img
            src={logo}
            alt="BitStakeNet Logo"
            className="h-10 w-auto drop-shadow-md"
          />
          <h1 className="text-[#F27D72] text-xl font-extrabold tracking-tight">
            BitStakeNet
          </h1>
        </div>

        <button
          onClick={handleLogout}
          className="bg-[#F27D72] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#733F5C] transition-all duration-300 shadow-md hover:shadow-lg"
        >
          Logout
        </button>
      </nav>

      {/* Main Dashboard */}
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <h1 className="text-4xl font-extrabold text-center text-[#0D0D0D]">
          Dashboard
        </h1>

        {/* Balances */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#F2F2F2] border border-[#733F5C] rounded-xl shadow-sm p-4 flex flex-col items-center">
            <h2 className="text-base font-semibold text-[#0D0D0D]">
              Onchain Wallet
            </h2>
            <p className="mt-3 text-2xl font-bold text-[#F27D72] break-all">
              {onchainBalance.toFixed(8)} <br />
              WBTC
            </p>
          </div>

          <div className="bg-[#F2F2F2] border border-[#733F5C] rounded-xl shadow-sm p-4 flex flex-col items-center">
            <h2 className="text-base font-semibold text-[#0D0D0D]">
              Vault Wallet
            </h2>
            <p className="mt-3 text-2xl font-bold text-[#F27D72] break-all">
              {walletBalance.toFixed(8)} <br /> WBTC
            </p>
          </div>

          <div className="bg-[#F2F2F2] border border-[#733F5C] rounded-xl shadow-sm p-4 flex flex-col items-center">
            <h2 className="text-base font-semibold text-[#0D0D0D]">
              Staked Balance
            </h2>
            <p className="mt-3 text-2xl font-bold text-[#F27D72] break-all">
              {stakedBalance.toFixed(8)} <br /> WBTC
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <DepositComponent />
          <StakeComponent />
          <UnstakeComponent />
          <WithdrawComponent />
        </div>

        <div className="grid grid-cols-1 gap-6">
          <SwapComponent />
          <LightningStarknetComponent />
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleClaimRewards}
            className="w-full md:w-1/3 bg-[#F27D72] text-white py-3 rounded-xl hover:bg-[#e96a5f] transition text-lg font-semibold shadow-md hover:shadow-lg"
          >
            Claim Rewards
          </button>
        </div>
      </div>
    </div>
  );
};
