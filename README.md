# GreenBasket — Client (Smart Grocery Marketplace & Delivery System)

## Project Purpose
**GreenBasket** is a full-stack smart grocery marketplace and delivery web application built with Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui. Customers can browse neighborhood grocery stores, search and filter products, manage their cart, check out with Stripe Test Mode or Cash on Delivery, track order timelines, and consult a Gemini AI Grocery Assistant. Store Managers manage their assigned store's products, stock, and orders, while Administrators oversee stores, managers, categories, all orders, transactions, refunds, and platform settings.

## Live URL
- **Live Site:** https://greenbasket-tawny.vercel.app
- **API Server:** https://greenbasket-server-azure.vercel.app

## Key Features
- **Public Marketplace:** Responsive Navbar with auth state and dynamic cart count, 3-slide Hero section, Category tiles, Featured Products, Special Offers, Why Choose GreenBasket, How It Works, FAQ, Footer (with X logo), and Framer Motion viewport/hover animations.
- **Shop & Product Details:** Left-sidebar search, category/price/stock/discount filters, sorting, pagination, and login-protected Product Details with live remaining stock and store info.
- **Authentication & RBAC:** Better Auth email/password login & registration (with password rules, role selection, and Cloudinary photo upload + live preview), Forgot Password, Google Social Login, and reload-safe private routes.
- **Role-Based Dashboards:**
  - **Customer:** Overview & chart, My Cart (quantity +/- and remove), Multi-store Checkout (Delivery Address + Stripe Test Mode / COD + `/payment/success|fail|cancel`), My Orders (timestamps, status timeline, delivery address, and cancellation/refund requests), and Profile management.
  - **Store Manager:** Store-scoped Overview, My Store product CRUD (with Cloudinary upload & live preview), Add Product (with inline `+ New Category`), Manage Orders (delivery address, items, status timeline, status updates), Admin Messages (with unread badge), and Profile.
  - **Admin:** Platform Overview (MongoDB Aggregation analytics), Store Managers (create/assign stores & activate/deactivate), Categories management, All Orders monitoring, Transactions & Refund Requests (approve/reject), Store Messages (with unread badge), Platform Settings, and Profile.
- **AI Grocery Assistant & UX States:** Floating Gemini AI chatbot for recommendations, meal ingredients, weekly lists, and out-of-stock alternatives, plus loading skeletons, custom 404, error boundary, and empty states.

## Local Setup & Scripts
1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL=http://localhost:5050` (or your deployed API URL).
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Verify: `npm run typecheck && npm run lint && npm test && npm run build`

## npm Packages Used
- **Framework & Core:** `next`, `react`, `react-dom`, `typescript`
- **UI & Styling:** `tailwindcss`, `tw-animate-css`, `@base-ui/react`, `shadcn`, `class-variance-authority`, `cn`, `lucide-react`, `framer-motion`, `sonner`, `next-themes`
- **Fonts:** `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/instrument-sans`
- **Auth & Validation:** `better-auth`, `zod`
- **Testing & Linting:** `vitest`, `eslint`, `eslint-config-next`, `prettier`
