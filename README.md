# CampusExchange — Verified University Student Marketplace

CampusExchange is a student-to-student services marketplace built on the MERN stack where verified university students can publish, browse, book, coordinate, and complete campus services safely.

---

## 🏛️ Key Features

1. **Academic Email OTP Verification (Brevo API):**
   - Students register with an approved institutional domain (`.edu`, `.ac.in`).
   - Transactional 6-digit one-time passwords with secure bcrypt hashing, 10-minute expiry, and rate limits.
   - Institutional disclaimer: *University email verification confirms access to an authorized institutional address; it does not independently guarantee active enrollment.*

2. **Student Profile & Marketplace Identity:**
   - Academic attributes: University/Campus, Department/Course, Study Year, and Skills Offered.
   - Prominent `✓ Verified Student` badges across profile and service listings.
   - Strict profile ownership authorization (students can edit only their own profile; `isVerified` and password hashes cannot be modified via profile endpoints).

3. **Service Management & Campus Filtering:**
   - Student service providers can create, update, and manage service listings with delivery modes (*Online*, *In-Person on Campus*, or *Both*).
   - Dynamic filtering by Campus, Academic Category, Delivery Mode, Budget, and Search keywords.

4. **Peer Booking & Order Lifecycle:**
   - Buyers can request service bookings with custom notes.
   - Providers have explicit authority to **Accept** or **Reject** pending requests before any commitment.
   - Controlled state transitions: `pending` → `accepted` / `rejected` → `in_progress` → `completed` / `cancelled`.

5. **Authorized Chat & Privacy:**
   - Only authorized order and conversation participants can view or send messages. Cross-user message access is strictly blocked (`403 Forbidden`).

---

## 🛠️ Technology Stack

- **Frontend:** React 19, Vite, React Router, TanStack Query, SCSS
- **Backend:** Node.js (ES Modules), Express 5, MongoDB, Mongoose, JWT (HttpOnly cookies), Bcrypt
- **Email:** Brevo Transactional Email API (`POST https://api.brevo.com/v3/smtp/email`)
- **Image Storage:** Cloudinary

---

## ⚙️ Environment Configuration

### Backend (`Backend/.env`)
```env
PORT=5000
MONGO=your_mongodb_connection_string
JWT_KEY=your_jwt_secret_key

# University Domain Allowlist (comma-separated)
ALLOWED_UNIVERSITY_DOMAINS=stanford.edu,berkeley.edu,mit.edu,gatech.edu,utexas.edu

# Brevo Transactional Email API
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender@domain.com
BREVO_SENDER_NAME=CampusExchange
```

---

## 🚀 Running the Project

### 1. Backend
```bash
cd Backend
npm install
npm start
```

### 2. Frontend
```bash
cd Frontend
npm install
npm run dev
```