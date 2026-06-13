# Booko – Stellar Booking System

Booko is a futuristic scheduling platform designed to help businesses optimize revenue and fill capacity by using real-time dynamic slots pricing. 

It features a stellar-inspired visual identity built using a dark glassmorphic design, neon gradients, smooth Framer Motion transitions, and a 3D WebGL rotating orbital core.

---

## 🚀 Key Features

1. **Futuristic Stellar UI**: High-fidelity dark mode with neon accents and an interactive React Three Fiber 3D background.
2. **Dynamic Pricing Engine**: Live pricing calculates based on slot demand factor:
   $$\text{Final Price} = (\text{Base Price} \times \text{Demand Factor}) + \text{Insurance (₹20)} + \text{Maintenance (₹30)}$$
3. **Integrated Wallet System**: Secure wallet management to add funds (minimum ₹100, maximum ₹10,000) and process instant checkout deductions.
4. **Card validation**: Robust regex validation for card top-ups (16-digit cards, MM/YY format, 3-digit CVV checks).
5. **Standalone/Offline Fallback**: If MongoDB or the Express server is offline, the frontend automatically falls back to a browser-based `localStorage` database simulator, keeping all features active out-of-the-box.

---

## 📁 Project Structure

```
booko-stellar/
├── backend/
│   ├── config/            # DB configuration
│   ├── controllers/       # Business logic (wallet, booking, services)
│   ├── models/            # Schema objects (User, Booking, Transaction)
│   ├── routes/            # REST API Routes
│   ├── server.js          # Express app entry
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable visuals (Navbar, 3D Canvas, Footer)
│   │   ├── pages/         # Screen pages (Home, Services, Booking, Wallet)
│   │   ├── services/      # Axios calls & localStorage simulation fallbacks
│   │   ├── App.jsx        # Routing setups
│   │   ├── index.css      # Custom styling sheets & scrollbars
│   │   └── main.jsx
│   └── package.json
└── README.md
```

---

## 🛠️ Installation & Run Guide

To run the application, open your terminal (e.g. PowerShell/cmd) and execute:

### Step 1: Install & Run Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the backend node modules:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   npm run dev
   ```
   *The server will run on [http://localhost:5000](http://localhost:5000). If no local MongoDB is running, it will gracefully log a warning and fall back to in-memory mode.*

### Step 2: Install & Run Frontend
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend application will boot up at [http://localhost:5173](http://localhost:5173).*

---

## 🧪 Testing Guidelines

1. **Verify Credit Card Validation**:
   - Navigate to `/wallet`.
   - Enter card data: 
     - *Card Number*: enter letters or numbers with length != 16. You will see card digits errors.
     - *Expiry*: enter expired dates or letters (e.g., `12/20` or `aa/bb`). You will see expiry warnings.
     - *CVV*: enter != 3 digits.
2. **Verify Wallet Bounds**:
   - Try to top-up with ₹50 (below minimum limit ₹100).
   - Try to top-up with ₹12,000 (above maximum limit ₹10,000).
3. **Verify Dynamic pricing shifts**:
   - Go to `/booking`.
   - Select a service (e.g. Salon Booking) and slot. Observe the initial price (₹350 total: ₹300 base + ₹20 insurance + ₹30 maintenance, minus 15% discount for 0 occupancy slot = ₹305).
   - Click "Book Slot". The price updates as soon as the first booking is made.
   - Try booking the exact same date and slot again. The pricing updates live because demand has changed.
4. **Verify Wallet Balance Deduction**:
   - Book a slot. The price of the slot will be deducted from your navbar wallet balance, and a deduction payment transaction log will be added to your ledger on `/wallet`.
