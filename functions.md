Ah, I see — you want **true atomic functions**, each doing **one single thing** only. Let’s break it down for the **three components**:

---

### **1. PortfolioOverview.tsx**

| **Atomic Function**     | **Purpose (1 task only)**          |
| ----------------------- | ---------------------------------- |
| `fetchTotalBalance()`   | Fetch total BTC/gBTC balance.      |
| `fetchWalletBalance()`  | Fetch gBTC in wallet.              |
| `fetchStakedBalance()`  | Fetch staked gBTC.                 |
| `fetchPendingRewards()` | Fetch pending reward amount.       |
| `formatBTC(value)`      | Format BTC/gBTC value for display. |

---

### **2. StakingActions.tsx**

| **Atomic Function**    | **Purpose (1 task only)**        |
| ---------------------- | -------------------------------- |
| `depositBTC(amount)`   | Initiate BTC → StarkNet deposit. |
| `stakeGBTC(amount)`    | Lock gBTC into staking pool.     |
| `claimRewards()`       | Claim accumulated rewards.       |
| `unstakeGBTC(amount)`  | Unstake gBTC from pool.          |
| `withdrawBTC(amount)`  | Bridge gBTC back to BTC.         |
| `openModal(modalType)` | Open a specific action modal.    |
| `closeModal()`         | Close currently open modal.      |

---

### **3. TransactionHistory.tsx**

| **Atomic Function**      | **Purpose (1 task only)**                |
| ------------------------ | ---------------------------------------- |
| `fetchAllTransactions()` | Retrieve all user transactions.          |
| `fetchStakes()`          | Retrieve only staking transactions.      |
| `fetchClaims()`          | Retrieve only reward claim transactions. |
| `fetchWithdrawals()`     | Retrieve only withdrawals.               |
| `formatTimestamp(ts)`    | Format timestamp for display.            |
| `getStatusColor(status)` | Map transaction status to a color.       |
| `refreshHistory()`       | Refresh the transaction list.            |

---

✅ **Key Principles Applied Here:**

- **Single Responsibility**: Each function does exactly one thing.
- **Composable**: Multiple atomic functions can be combined to create complex behaviors.
- **Reusable**: Easy to call individually from UI elements or other hooks.

---

If you want, I can **re-draft all three components** using **only these atomic functions**, so each component is fully modular and plug-and-play.

Do you want me to do that next?
