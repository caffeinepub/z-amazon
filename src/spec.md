# Specification

## Summary
**Goal:** Build an Amazon-like e-commerce MVP named Z-Amazon with core shopping flows, admin catalog management, a distinct non-blue/purple visual theme, and Motoko backend APIs with persistent storage.

**Planned changes:**
- Create storefront pages: home with featured products and hero banner, product browse/listing with category filtering and sorting, search results, and product detail pages with images, price, rating, description, and add-to-cart.
- Implement cart flow (add/remove, quantity adjustments, subtotal) and persist cart across refreshes for the same Internet Identity signed-in user.
- Implement checkout (requires sign-in) with a basic shipping form (name, address, phone), place-order action that clears the cart, and an Orders page with order history and order details.
- Build a minimal admin interface for product/category CRUD and featured product management, restricted by an allowlisted set of principals enforced in both UI and backend.
- Implement Motoko data models and query/update APIs for products, categories, featured products, carts, and orders, with stable storage across canister upgrades.
- Apply a cohesive Z-Amazon theme (typography, spacing, color system not using blue/purple), including header with search and cart access, consistent components, and a footer.
- Add UX quality: loading, empty, and error states; form validation for checkout and admin product editing.
- Add generated static branding assets (logo, hero/banner, category icons) loaded from `frontend/public/assets/generated` and used in the UI.

**User-visible outcome:** Users can browse/search products, view product details, add items to a persistent cart, sign in with Internet Identity to checkout and place orders, and view order history; admins can manage products, categories, and featured items via a restricted admin interface.
