# GreenBasket — Client (Smart Grocery Marketplace & Delivery System)

## Project Purpose
GreenBasket connects customers with neighborhood grocery stores. Customers can browse categories, search and filter products, add items to their cart, check out with Stripe or Cash on Delivery, track order statuses, and get shopping recommendations from a Gemini AI Grocery Assistant. Store Managers manage their assigned store's inventory and orders, while Administrators oversee stores, managers, transactions, and platform settings.

## Live URL
- **Live Site:** `<Add your deployed Vercel URL here>`
- **API Server:** `<Add your deployed backend URL here>`

## Key Features
- **Public Marketplace:** 3-slide Hero section, Category tiles, Featured Products, Special Offers, Why Choose GreenBasket, How It Works, FAQ, and Framer Motion viewport animations.
- **Shop & Product Details:** Left-sidebar search, category/price/stock/offers filtering, sorting, pagination, and login-protected Product Details with live remaining stock.
- **Authentication & RBAC:** Better Auth email/password + Google Social Login, password policy enforcement, and reload-safe private routes.
- **Role-Based Dashboards:**
  - **Customer:** Overview & chart, My Cart, Multi-store Checkout (Stripe Test Mode + COD), My Orders with cancellation, and Profile management.
  - **Store Manager:** Store-scoped Overview, My Store product CRUD, Add Product (Cloudinary upload or URL), Order status workflow, and Profile.
  - **Admin:** Platform Overview (MongoDB Aggregation analytics), Manage Store Managers (activate/deactivate + store assignment), Transactions filter, Platform Settings (currency & thresholds), and Profile.
- **AI Grocery Assistant:** Floating chatbot connected to Google Gemini via the backend API.

## npm Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `tw-animate-css`, `class-variance-authority`, `clsx`, `tailwind-merge`
- `@base-ui/react`, `lucide-react`, `framer-motion`, `sonner`, `next-themes`
- `better-auth`, `zod`
- `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/instrument-sans`
- `vitest`, `eslint`, `prettier`
