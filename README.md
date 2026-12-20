# 🍕 PizzaHub – Frontend

The frontend application for **PizzaHub**, a multi-restaurant food ordering and restaurant management platform.

Built with Next.js, React, TypeScript, and Tailwind CSS, PizzaHub provides a responsive and user-friendly experience for customers, restaurant owners, and administrators.

The frontend communicates with the PizzaHub REST API backend for authentication, restaurant management, food discovery, cart operations, order processing, payments, and administration.

---

## 🚀 Core Features

PizzaHub provides three role-based experiences.

### 1. Customer Storefront

Customers can discover restaurants, explore food menus, place orders, and manage their accounts.

**Restaurant Discovery**
- Browse approved restaurants.
- Search restaurants by name.
- Filter restaurants by category.
- Filter restaurants by city.
- Filter open and closed restaurants.
- View restaurant details and ratings.
- Browse restaurant menus.

**Food & Menu**
- Browse food items.
- Explore menu categories.
- View food details, descriptions, prices, and images.
- Check food availability.

**Shopping Cart**
- Add food items to cart.
- Update item quantities.
- Remove cart items.
- Clear cart.
- View cart subtotal.
- Validate food availability and pricing before checkout.
- Support one restaurant per cart.

**Checkout & Payments**
- Choose delivery or pickup.
- Select a saved delivery address.
- Manage delivery information.
- Choose Cash on Delivery (COD) or Stripe.
- Redirect to Stripe Checkout.
- Handle successful and cancelled payment redirects.
- Display payment status.

**Order Management**
- View order history.
- View order details.
- Track order status.
- Cancel eligible orders.
- View payment information.
- Submit restaurant reviews after successful delivery.

**Customer Account**
- Register and log in.
- Manage profile information.
- Upload profile images.
- Manage delivery addresses.
- Set a default address.
- View favorite restaurants.
- Add and remove favorite restaurants.
- Manage personal reviews.

### 2. Restaurant Dashboard

Restaurant owners can manage their restaurant operations.

**Dashboard Overview**
- Display restaurant information.
- Display restaurant approval status.
- Display open/closed status.
- Show incoming orders.
- Show order statistics.

**Restaurant Management**
- Register a restaurant.
- View restaurant profile.
- Update restaurant information.
- Upload restaurant images.
- Toggle restaurant open/closed status.
- Display pending, approved, rejected, or suspended status.

**Menu Management**
- Create menu categories.
- View menu categories.
- Update menu categories.
- Activate/deactivate menu categories.
- Create food items.
- Edit food information.
- Upload food images.
- Update food prices.
- Manage food availability.
- Soft-delete food items.
- Restore deleted food items.

**Order Management**
- View incoming orders.
- Filter orders by status.
- View order details.
- Update order status.
- Manage order fulfillment.
- View payment status.

### 3. Admin Dashboard

Administrators control the platform.

**Dashboard Overview**
- Display platform statistics.
- Monitor restaurants.
- Monitor customers.
- Monitor orders.
- Monitor payments.

**Restaurant Management**
- View all restaurants.
- View restaurant details.
- Approve restaurant applications.
- Reject restaurant applications.
- Suspend restaurants.
- Permanently delete restaurants.

**Category Management**
- Create global categories.
- Update categories.
- Activate/deactivate categories.
- Permanently delete categories.

**Food Management**
- View all food items.
- Update food availability.
- Soft-delete food items.
- Restore food items.
- Permanently delete food items.

**Order Management**
- View all customer orders.
- Filter orders.
- View order details.
- Update order status.

**Payment Management**
- View all payments.
- Filter payment records.
- View payment details.
- Issue eligible Stripe refunds.

**Review Management**
- View all reviews.
- Monitor customer feedback.
- Delete inappropriate reviews.

---

## 🛠️ Technology Stack

### Core Technologies

- **Next.js** – React framework with App Router.
- **React** – Component-based UI development.
- **TypeScript** – Strict type safety.
- **Tailwind CSS** – Utility-first styling.
- **Lucide React** – Icons.

### Authentication & Validation

- **Better Auth** – Authentication and session management.
- **Zod** – Form and data validation.
- **React Hook Form** – Form state management.

### Data & API Management

- REST API integration.
- Native Fetch API.
- Centralized API client.
- Custom React hooks.
- TypeScript API response types.

### Payment & Media

- Stripe Checkout – Online payments.
- Cloudinary – Image uploads and management.

---

## 📁 Project Structure

```text
pizzahub-frontend/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── restaurants/
│   │   │   ├── foods/
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── forgot-password/
│   │   │   └── reset-password/
│   │   │
│   │   ├── (customer)/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── orders/
│   │   │   ├── favorites/
│   │   │   ├── addresses/
│   │   │   └── profile/
│   │   │
│   │   ├── (restaurant)/
│   │   │   └── restaurant/
│   │   │       ├── dashboard/
│   │   │       ├── profile/
│   │   │       ├── menu-categories/
│   │   │       ├── foods/
│   │   │       └── orders/
│   │   │
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── dashboard/
│   │   │       ├── restaurants/
│   │   │       ├── categories/
│   │   │       ├── foods/
│   │   │       ├── orders/
│   │   │       ├── payments/
│   │   │       └── reviews/
│   │   │
│   │   ├── checkout/
│   │   │   ├── success/
│   │   │   └── cancel/
│   │   │
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   ├── loading.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   ├── layout/
│   │   ├── restaurant/
│   │   ├── food/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   ├── profile/
│   │   └── dashboard/
│   │
│   ├── config/
│   │   ├── api.ts
│   │   └── auth.ts
│   │
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   ├── use-profile.ts
│   │   ├── use-cart.ts
│   │   └── ...
│   │
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── auth-client.ts
│   │   └── utils.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── restaurant.service.ts
│   │   ├── category.service.ts
│   │   ├── food.service.ts
│   │   ├── cart.service.ts
│   │   ├── address.service.ts
│   │   ├── order.service.ts
│   │   ├── payment.service.ts
│   │   ├── favorite.service.ts
│   │   ├── review.service.ts
│   │   └── upload.service.ts
│   │
│   ├── types/
│   │   ├── auth.types.ts
│   │   ├── restaurant.types.ts
│   │   ├── category.types.ts
│   │   ├── food.types.ts
│   │   ├── cart.types.ts
│   │   ├── address.types.ts
│   │   ├── order.types.ts
│   │   ├── payment.types.ts
│   │   ├── favorite.types.ts
│   │   └── review.types.ts
│   │
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   ├── profile.validator.ts
│   │   ├── restaurant.validator.ts
│   │   ├── category.validator.ts
│   │   ├── food.validator.ts
│   │   ├── address.validator.ts
│   │   ├── cart.validator.ts
│   │   ├── order.validator.ts
│   │   └── review.validator.ts
│   │
│   ├── providers/
│   │   └── ...
│   │
│   └── middleware.ts
│
├── .env.local
├── .gitignore
├── next.config.ts
├── package.json
└── README.md
```

*This is the planned structure. Create folders and files when the corresponding features are implemented.*

---

## 🔐 Authentication & Authorization

Better Auth is used for authentication.

### Authentication Features
- Customer registration.
- Restaurant registration.
- Login and logout.
- Session management.
- Password reset.
- Email verification.
- Profile management.

### User Roles

| Role | Access |
|---|---|
| Customer | Storefront, cart, checkout, orders, profile |
| Restaurant | Restaurant dashboard and restaurant operations |
| Admin | Admin dashboard and platform management |

### Protected Routes

- Customer routes require an authenticated customer.
- Restaurant routes require an authenticated restaurant.
- Admin routes require an authenticated admin.

The frontend must never rely on client-side role checks alone. Backend authorization remains the final security boundary.

---

## 🔗 Backend API Integration

Backend base URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Better Auth

```text
/api/auth/*
```

### Custom REST API

| Module | API Prefix |
|---|---|
| Profile | `/api/v1/auth` |
| Uploads | `/api/v1/uploads` |
| Restaurants | `/api/v1/restaurants` |
| Categories | `/api/v1/categories` |
| Menu Categories | `/api/v1/menu-categories` |
| Foods | `/api/v1/foods` |
| Addresses | `/api/v1/addresses` |
| Favorites | `/api/v1/favorites` |
| Cart | `/api/v1/cart` |
| Orders | `/api/v1/orders` |
| Payments | `/api/v1/payments` |
| Reviews | `/api/v1/reviews` |

The frontend should consume the existing backend endpoints instead of duplicating backend business logic.

### API Integration Rules

- Use a centralized API client.
- Include credentials for authenticated requests.
- Handle API errors consistently.
- Validate form data with Zod.
- Use TypeScript types for API requests and responses.
- Implement loading, success, empty, and error states.
- Keep API requests inside service modules.
- Use hooks to connect services with UI components.

---

## 💳 Payment Integration

PizzaHub uses Stripe Checkout for online payments.

### Payment Flow

1. Customer adds food to cart.
2. Customer proceeds to checkout.
3. Customer chooses delivery or pickup.
4. Customer selects COD or Stripe.
5. Frontend creates an order through the backend.
6. For Stripe, frontend requests a Checkout session.
7. Customer is redirected to Stripe Checkout.
8. Stripe redirects the customer to the success or cancel page.
9. Frontend verifies the payment through the backend.
10. Display the confirmed payment and order status.

The backend webhook is responsible for reliable payment synchronization. The frontend must not independently mark an order as paid.

---

## 🖼️ Image Upload Integration

Cloudinary is used for image storage.

The frontend uses the backend endpoint:

```text
POST /api/v1/uploads/signature
```

Supported upload contexts:
- Profiles
- Restaurants
- Foods
- Categories

Upload workflow:

1. Request a signed upload signature from the backend.
2. Upload the image directly to Cloudinary.
3. Receive the uploaded image URL.
4. Save the URL through the appropriate backend API.

Never expose Cloudinary API secrets or signing credentials in the frontend.

---

## 🎨 UI/UX Design Guidelines

The interface should be modern, responsive, accessible, and consistent.

### Customer Storefront
- Clean navigation.
- Attractive restaurant cards.
- Food cards with images and prices.
- Search and filtering.
- Responsive food menus.
- Easy cart access.
- Simple checkout experience.

### Restaurant Dashboard
- Sidebar navigation.
- Dashboard overview cards.
- Data tables.
- Food management forms.
- Order management interface.
- Status badges.
- Confirmation dialogs.

### Admin Dashboard
- Professional administration layout.
- Sidebar navigation.
- Statistics cards.
- Restaurant approval interface.
- Category management tables.
- Order and payment management.
- Review moderation interface.

### Responsive Design
- Desktop-first dashboard layouts.
- Mobile-friendly storefront.
- Responsive navigation.
- Mobile-friendly forms and tables.
- Consistent spacing and typography.

---

## ⚙️ Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Use additional environment variables only when required by the actual frontend implementation.

Never place secret API keys in `NEXT_PUBLIC_` variables.

---

## 🏗️ Frontend Development Roadmap

Build the frontend in the following order.

### Phase 1: Project Foundation
- Initialize Next.js with TypeScript.
- Configure Tailwind CSS.
- Configure project aliases.
- Create the folder structure.
- Configure environment variables.
- Establish global styles and fonts.
- Create reusable UI components.

### Phase 2: Global Layout & UI
- Create root layout.
- Create public navigation.
- Create footer.
- Create dashboard layouts.
- Create sidebar navigation.
- Create responsive layouts.
- Create reusable cards, buttons, modals, tables, and forms.

### Phase 3: Error & Loading Infrastructure
- Global error page.
- Route-level error pages.
- Global not-found page.
- Route-level loading states.
- Reusable loading indicators.
- Empty states.
- API error handling.

### Phase 4: API & Authentication Foundation
- Configure Better Auth client.
- Configure API client.
- Create authentication types.
- Create authentication validators.
- Create authentication services.
- Create authentication hooks.
- Implement session management.
- Implement login and registration.
- Implement logout.
- Implement protected routes.
- Implement role-based navigation.
- Test authentication.

### Phase 5: Customer Storefront
- Homepage.
- Restaurant listing.
- Restaurant search and filtering.
- Restaurant details.
- Food menu.
- Food details.
- Restaurant reviews and ratings.

### Phase 6: Customer Account
- Customer profile.
- Profile image upload.
- Address management.
- Favorite restaurants.
- Profile editing.

### Phase 7: Cart & Checkout
- Cart page.
- Cart item management.
- Cart validation.
- Checkout page.
- Delivery and pickup selection.
- Address selection.
- COD payment.
- Stripe Checkout integration.
- Payment success page.
- Payment cancellation page.

### Phase 8: Customer Orders
- Order history.
- Order details.
- Order status display.
- Order cancellation.
- Payment information.
- Restaurant reviews.

### Phase 9: Restaurant Dashboard
- Restaurant dashboard overview.
- Restaurant registration.
- Restaurant profile.
- Restaurant approval status.
- Open/closed management.
- Menu category management.
- Food management.
- Food availability.
- Soft-delete and restore.
- Restaurant order management.
- Order status updates.

### Phase 10: Admin Dashboard
- Admin dashboard overview.
- Restaurant management.
- Restaurant approval and suspension.
- Global category management.
- Food management.
- Order management.
- Payment management.
- Refund management.
- Review moderation.

### Phase 11: Final Testing & Optimization
- Authentication testing.
- Role-based access testing.
- Form validation testing.
- API integration testing.
- Cart and checkout testing.
- Stripe payment testing.
- Order workflow testing.
- Responsive design testing.
- Accessibility improvements.
- Performance optimization.
- Production build testing.

---

## 🧪 Testing Strategy

Each feature should be tested before moving to the next module.

Testing should cover:

- Form validation.
- API request and response handling.
- Authentication and session persistence.
- Role-based route protection.
- Unauthorized access.
- Loading and error states.
- CRUD operations.
- Cart calculations and validation.
- Checkout workflow.
- Stripe payment verification.
- Order status transitions.
- Responsive layouts.

---

## 🔮 Future Improvements

- Multi-branch restaurant interface.
- Branch selection for customers.
- Branch-specific menus and availability.
- Real-time order updates.
- Advanced analytics.
- Improved restaurant reporting.
- Enhanced customer experience.

**Note:** The current backend README documents one restaurant per owner but does not yet document branch APIs. The multi-branch frontend should be implemented after the backend supports branch management and branch-aware food, cart, and order operations.

---

## 🎯 Project Goal

Build a professional, scalable, secure, and responsive food ordering platform that connects customers, restaurants, and administrators through a unified application.

**PizzaHub – One Platform, Multiple Restaurants, Better Food Experiences.** 🍕