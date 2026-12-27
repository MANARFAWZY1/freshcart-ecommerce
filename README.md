# FreshCart

A complete e-commerce front end for the Route Academy **Route E-commerce API**, built with Next.js (App Router), TypeScript and Tailwind CSS. It covers every part of the course brief: authentication, the homepage, all listing pages, cart, wishlist, both payment methods and the orders page.

## Stack

- **Next.js 15** (App Router, all data pages are client components that talk to the API with axios)
- **TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/postcss`)
- **react-hook-form + zod** for every form
- **axios** for API calls

## API

- Base URL: `https://ecommerce.routemisr.com/api/v1`
- The API expects the JWT in a header named `token` (not `Authorization: Bearer`). This is handled in `src/lib/api.ts`.
- The token is stored in `localStorage` after login/register and attached to every request by an axios interceptor.
- You can override the base URL with an environment variable (see `.env.example`):

```
NEXT_PUBLIC_API_BASE_URL=https://ecommerce.routemisr.com/api/v1
```

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production build:

```bash
npm run build
npm start
```

Node 20 or newer is required.

## What each page does

| Route | Page | What it does |
| --- | --- | --- |
| `/` | Home | Hero, service badges, "Shop by category" grid, promo banners, featured products, best sellers, popular brands, newsletter |
| `/products` | Products listing | Green banner with breadcrumb, "Showing N products", five-column grid with wishlist / compare / quick view actions, active-filter line with Clear all, empty state, pagination. Search runs from the navbar search box and filters the whole catalog in the browser; category and brand links filter the list. Sorting is available through the `?sort=` URL parameter (-price, price, -sold, -ratingsAverage) |
| `/products/[id]` | Product details | Image gallery, price/discount, stock, quantity, add to cart, buy now, wishlist toggle, description + specs tabs, reviews list, add-review form, related products |
| `/brands` | Brands | All brands in a grid with a local search box |
| `/brands/[id]` | Brand details | Brand header + its products with pagination |
| `/categories` | Categories | All categories with their subcategories listed |
| `/categories/[id]` | Category details | Category header, subcategory chips, products with pagination |
| `/cart` | Cart | Display items, increase/decrease quantity, remove item, clear cart, order summary |
| `/wishlist` | Wishlist | Display saved products, remove, add to cart |
| `/checkout` | Checkout | Shipping address (with saved addresses from the API), save-address option, cash on delivery or online card payment, order summary |
| `/orders` | Orders | Order history with items, payment method, paid/delivered status and shipping address |
| `/login` | Login | Two-panel layout: illustration panel plus email/password form with show-password toggle, Forgot Password link and trust badges; redirects back to the page you came from |
| `/register` | Register | Name, email, phone, password + confirmation |
| `/forgot-password` | Forgot password | Three steps: request code, verify code, set a new password |
| `/change-password` | Change password | Current password + new password, refreshes the stored token |
| `/profile` | Profile | Account details, saved addresses (add/remove), quick links |
| `/allorders` | Payment return | Where the Stripe checkout sends you back; forwards to `/orders` |

## API endpoints used

Auth: `POST /auth/signup`, `POST /auth/signin`, `GET /auth/verifyToken`, `POST /auth/forgotPasswords`, `POST /auth/verifyResetCode`, `PUT /auth/resetPassword`, `PUT /users/changeMyPassword`, `GET /users/:id`.

Catalog: `GET /products` (page, limit, sort, brand, category, price[gte], price[lte]), `GET /products/:id`, `GET /products/:id/reviews`, `POST /reviews`, `GET /categories`, `GET /categories/:id`, `GET /categories/:id/subcategories`, `GET /subcategories`, `GET /brands`, `GET /brands/:id`.

Cart: `GET /cart`, `POST /cart`, `PUT /cart/:productId`, `DELETE /cart/:productId`, `DELETE /cart`.

Wishlist: `GET /wishlist`, `POST /wishlist`, `DELETE /wishlist/:productId`.

Orders and addresses: `POST /orders/:cartId` (cash), `POST /orders/checkout-session/:cartId` (online), `GET /orders/user/:userId`, `GET /addresses`, `POST /addresses`, `DELETE /addresses/:id`.

## Project structure

```
src/
  app/                 App Router routes (one folder per page, page.tsx)
    products/          listing + [id] details
    brands/            listing + [id] details
    categories/        listing + [id] details
    cart/ wishlist/ checkout/ orders/ profile/
    login/ register/ forgot-password/ change-password/
    layout.tsx globals.css page.tsx not-found.tsx icon.svg
  components/          Navbar, Footer, ProductCard, ProductGrid, Rating, Pagination,
                       AuthGate, EmptyState, Loader, SectionHeading, icons
  context/             AuthContext, CartContext, WishlistContext, ToastContext
  lib/                 api.ts (all API calls), types.ts, utils.ts
```

## Notes and known API quirks

- **Search:** the live API's `keyword` parameter returns zero results for every query, so the products page searches the catalog client-side when a search term is present. Everything else (filters, sorting, pagination) uses the API query parameters.
- **Logged-in user:** `GET /users/getLoggedUserData` currently errors on the API, so the profile is loaded from `GET /auth/verifyToken` plus `GET /users/:id`.
- **Subcategory filtering:** the API's `subcategory` filter returns no products, so subcategories are shown as labels on the category page instead of as filters.
- **No sidebar filter panel:** the products page follows the course reference design, which has no filter sidebar. Category and brand filtering is reached from the Categories and Brands pages and from the navbar Categories dropdown, and the page shows an "Active Filters: Clear all" line whenever a filter is applied.
- **No social sign-in:** the reference has Google and Facebook buttons; the Route API only supports email and password accounts, so those buttons are not included rather than added as dead controls.
- **Online payment:** uses the API's Stripe checkout session. In Stripe test mode you are redirected to Stripe's hosted page; the API returns you to `/allorders`, which forwards to `/orders`.
- **Cart items:** the cart endpoint returns product ids rather than full products, so the cart context fetches each product to show its title and image.
- Product images are served by `ecommerce.routemisr.com` and rendered with plain `<img>` tags.
