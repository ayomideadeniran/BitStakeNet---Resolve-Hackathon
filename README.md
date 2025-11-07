# BitStarkNet 🔗

<p align="center">
A secure Bitcoin-StarkNet bridge solution for seamless asset transfers between Bitcoin and StarkNet with DeFi functionality.
</p>

<p align="center">
  <img src="assets/banner.png" alt="BitStarkNet Banner" width="800"/>
</p>

---

## 🚀 Quick Development Setup

### Prerequisites

<p align="center">
  <strong>Node.js</strong> (v18 or higher)<br>
  <strong>PostgreSQL</strong> (v12 or higher)<br>
  <strong>Git</strong>
</p>

### 1. Clone Repository

```bash
git clone https://github.com/vicjuma/Resolve-Hackathon.git
cd Resolve-Hackathon
```

### 2. Database Setup

```bash
# Create PostgreSQL database and user
sudo -u postgres psql -c "CREATE USER bitstarknet_db_user WITH PASSWORD 'bitstarknet_db_admin_password';"
sudo -u postgres psql -c "ALTER USER bitstarknet_db_user WITH SUPERUSER;"
sudo -u postgres psql -c "CREATE DATABASE bitstarknet_db OWNER bitstarknet_db_user;"
```

### 3. Backend Setup (Runs on port 7777)

```bash
cd bitstarknet
npm install

# Configure environment
cp secrets/.env.example secrets/.env
# Edit secrets/.env with your database credentials

# Initialize database
npx prisma generate
npx prisma migrate dev --name init

# Start backend server
npm run start:dev
```

### 4. Frontend Setup

```bash
# Open new terminal
cd client
npm install
npm run dev
```

---

## ✅ Verification

<p align="center">
After setup, verify all services are running:
</p>

<p align="center">
  <strong>Backend API</strong>: http://localhost:7777 (NestJS welcome message)<br>
  <strong>Frontend App</strong>: http://localhost:5173 (React application)<br>
  <strong>Database</strong>: `psql -U bitstarknet_db_user -d bitstarknet_db -h localhost`
</p>

---

## 🌟 What is BitStarkNet?

<p align="center">
BitStarkNet is a comprehensive bridge solution that enables:
</p>

<p align="center">
  <strong>🔒 Secure Bitcoin ↔ StarkNet Transfers</strong> - Move assets between chains securely<br>
  <strong>💰 Staking & Yield Generation</strong> - Earn returns on your deposited assets<br>
  <strong>⚡ Lightning Swaps</strong> - Fast Bitcoin L1 → StarkNet L2 transfers with QR codes<br>
  <strong>🛡️ 2FA-Protected Transactions</strong> - TOTP verification for all sensitive operations<br>
  <strong>🎯 Self-Custody Asset Management</strong> - Full control over your assets
</p>

---

## 🛠️ Technology Stack

<p align="center">

| Layer          | Technology                                        |
| -------------- | ------------------------------------------------- |
| **Frontend**   | React, TypeScript, TailwindCSS, Cavos SDK         |
| **Backend**    | NestJS, PostgreSQL, Prisma, Cavos SDK, Atomiq SDK |
| **Blockchain** | StarkNet, Cairo smart contracts                   |
| **Security**   | JWT, Argon2, TOTP 2FA                             |

</p>

---

## 📍 Development Endpoints

<p align="center">

| Service     | URL                   | Purpose          |
| ----------- | --------------------- | ---------------- |
| Frontend    | http://localhost:5173 | Main application |
| Backend API | http://localhost:7777 | REST API server  |

</p>

---

## 🚨 Troubleshooting

<p align="center">

**Database Connection Issues:**<br>
Ensure PostgreSQL is running: `sudo service postgresql start`<br>
Verify credentials in `secrets/.env`

**Port Conflicts:**<br>
Backend runs on port 7777, frontend on 5173<br>
Kill conflicting processes: `npx kill-port 7777` or `npx kill-port 5173`

**Prisma Errors:**<br>
Regenerate client: `npx prisma generate`<br>
Reset database: `npx prisma migrate reset`

</p>

---

## 🎯 Next Steps

<p align="center">
1. <strong>Access the frontend</strong> at http://localhost:5173<br>
2. <strong>Test the API</strong> at http://localhost:7777/api<br>
3. <strong>Explore features</strong>: Deposits, staking, swaps with 2FA protection<br>
4. <strong>Review smart contracts</strong> in the `contract/` directory
</p>

---

<p align="center">
<strong>Your BitStarkNet development environment is now fully configured and ready for development!</strong> 🚀
</p>

<p align="center">
<em>For issues or questions, check the documentation above or create an issue in the repository.</em>
</p>
