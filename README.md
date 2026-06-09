# SWIN — Premium Clothing Store

A full-stack e-commerce platform for **SWIN**, a premium clothing brand built with React + Vite + Supabase.

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Hero section, featured products |
| Shop | `/shop` | Product grid with category filters |
| Product | `/product/:id` | Images, sizes, Add to Cart / Buy Now |
| Cart | `/cart` | Items, quantities, order summary |
| Checkout | `/checkout` | Name, phone, address + Razorpay payment |
| Order Confirmation | `/confirmation` | Order ID, summary, thank you |
| Admin Panel | `/admin` | Product CRUD, image upload, orders view |

## Tech Stack

- **Frontend**: React 18 + Vite
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage (product images)
- **Payments**: Razorpay (UPI, GPay, Paytm, Cards)
- **Styling**: Vanilla CSS (dark premium aesthetic)

## Setup

### 1. Clone the repo
```bash
git clone https://github.com/Faxhii/websiteoficial.git
cd websiteoficial
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the root:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 4. Set up the database
Run `ALL-IN-ONE-FIX.sql` in your Supabase SQL Editor to create all tables, policies, and seed data.

### 5. Run locally
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Admin Panel

Navigate to `/admin` and log in with your Supabase Auth credentials.

Features:
- Add / Edit / Delete products
- Upload product images to Supabase Storage
- View all customer orders
- Update tracking links

## Responsive Design

Fully responsive across all devices:
- Desktop (1280px+)
- Tablet (768px to 1024px)
- Mobile (375px to 768px)

## License

2025 SWIN. All rights reserved.
