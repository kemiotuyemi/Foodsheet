# Product Requirements Document (PRD)

## Foodsheet — Mobile-First Food Ordering Platform for Nigeria

**Version:** 1.0
**Product:** Foodsheet
**Platform:** Responsive Web Application (Mobile-first)
**Primary Market:** Nigeria
**Target Users:**

* Food Vendors
* End Consumers
* (Future) Delivery Partners
* Admin

---

# 1. Product Vision

Foodsheet is a mobile-first food marketplace that connects Nigerians with nearby food vendors. It enables consumers to discover, order, and pay for meals quickly while allowing vendors to easily manage menus, orders, inventory, and customer interactions.

Unlike Uber Eats, Foodsheet is designed specifically around Nigerian buying habits, local food vendors, mobile data limitations, and simple user experiences.

---

# 2. Goals

### Customer Goals

* Discover nearby food vendors
* Order food within 2 minutes
* Save favorite vendors
* Reorder previous meals
* Track order status
* Receive order notifications

### Vendor Goals

* Receive new orders instantly
* Manage menu easily
* Update food availability
* Accept/reject orders
* Track earnings
* View sales analytics

### Business Goals

* Increase daily completed orders
* High vendor retention
* High customer repeat purchases
* Fast onboarding

---

# 3. User Personas

## Consumer

Age:
18–45

Uses:

* Android
* iPhone
* Mostly mobile browsers

Goals:

* Find affordable food
* Quick checkout
* Easy payment
* Nearby restaurants

Pain Points:

* Slow apps
* Hidden fees
* Poor navigation

---

## Vendor

Small business owners

Examples:

* Bukas
* Fast food restaurants
* Shawarma vendors
* Suya sellers
* Home kitchens

Needs:

* Easy dashboard
* Fast order alerts
* Menu management
* Daily sales tracking

---

# 4. Core Features

## Consumer

### Authentication

* Email Login
* OTP Login
* Google Login (future)

---

### Home

* Search
* Categories
* Nearby vendors
* Popular vendors
* Recommended meals

---

### Vendor Page

* Vendor info
* Rating
* Delivery time
* Distance
* Menu
* Categories
* Reviews

---

### Cart

* Add items
* Remove items
* Quantity adjustment
* Special instructions

---

### Checkout

Address

Phone number

Delivery method

Payment

Order summary

Promo code

---

### Orders

Upcoming orders

Completed orders

Cancelled

Reorder

---

### Profile

Addresses

Payment methods

Saved vendors

Order history

Settings

---

## Vendor

### Dashboard

Today's sales

Orders

Pending orders

Revenue

Analytics

---

### Menu Management

Create menu

Edit menu

Upload images

Availability toggle

Category management

Pricing

---

### Orders

Accept

Reject

Preparing

Ready

Completed

---

### Store Settings

Business hours

Address

Delivery radius

Minimum order

Store status

---

# 5. User Flows

---

## Consumer Journey

```
Landing Page

↓

Browse Vendors

↓

Open Vendor

↓

Browse Menu

↓

Add Food

↓

Cart

↓

Checkout

↓

Payment

↓

Order Confirmation

↓

Track Order

↓

Delivered

↓

Review Vendor
```

---

## Vendor Journey

```
Signup

↓

Verify Account

↓

Create Store

↓

Upload Menu

↓

Receive Order

↓

Accept Order

↓

Prepare Food

↓

Ready

↓

Completed

↓

Receive Payment
```

---

# 6. Navigation

## Bottom Navigation (Consumer)

🏠 Home

🔍 Search

🛒 Cart

📦 Orders

👤 Profile

---

## Vendor Navigation

Dashboard

Orders

Menu

Analytics

Settings

---

# 7. Information Architecture

```
Home

├── Categories

├── Search

├── Vendor

│      ├ Menu

│      ├ Reviews

│      ├ About

│

├── Cart

├── Checkout

├── Orders

├── Notifications

└── Profile
```

---

# 8. Design Direction

## Overall Feel

Minimal

Modern

Friendly

Fast

Lightweight

Comfortable

Nigerian-inspired

---

## Inspirations

* Uber Eats
* Jumia Food
* Bolt Food
* Moniepoint
* Opay

---

## Design Principles

### 1. One-handed usage

Everything reachable with one thumb.

---

### 2. Large touch targets

48px minimum

---

### 3. Large typography

Easy to read outdoors.

---

### 4. Minimal screens

Less scrolling

Less clutter

---

### 5. Fast loading

Skeleton loaders

Lazy loading

Optimized images

---

# 9. Color Palette

Primary Green

```
#1FAA59
```

Accent Orange

```
#FF8C42
```

Background

```
#FAFAFA
```

Text

```
#1F2937
```

Danger

```
#DC2626
```

Success

```
#22C55E
```

---

# 10. Typography

Primary:

Inter

Fallback:

System UI

---

Weights

Regular

Medium

Semibold

Bold

---

# 11. UI Components

Buttons

Cards

Bottom sheets

Search bar

Floating Cart Button

Ratings

Food Cards

Vendor Cards

Chips

Tabs

Bottom Navigation

Toast Notifications

Skeleton Loader

Modal

Drawer

---

# 12. UX Principles

### Never more than 3 taps to order.

### Always show CTA.

### Sticky checkout button.

### Infinite scrolling.

### Search always visible.

### Smart recommendations.

---

# 13. Vendor Dashboard

Cards

Today's Orders

Pending Orders

Revenue

Visitors

Popular Meals

Charts

Recent Orders

Inventory Alerts

---

# 14. Notifications

Consumer

Order accepted

Preparing

Out for delivery

Delivered

Promotions

---

Vendor

New order

Cancelled order

Low inventory

New review

Payment received

---

# 15. Database (PostgreSQL)

Users

```
id

name

email

phone

role

created_at
```

---

Vendors

```
id

owner_id

business_name

address

location

rating

delivery_fee

```

---

Menu Items

```
id

vendor_id

name

description

price

category

available

image
```

---

Orders

```
id

customer_id

vendor_id

status

total

payment_status

created_at
```

---

Order Items

```
id

order_id

menu_item_id

quantity

price
```

---

Addresses

```
id

user_id

address

latitude

longitude
```

---

Reviews

```
id

vendor_id

customer_id

rating

comment
```

---

# 16. Recommended Tech Stack

## Frontend

**Next.js 15 (React + TypeScript)**

Why:

* Excellent mobile performance
* Server-side rendering for SEO
* Fast routing
* Progressive Web App (PWA) support
* Strong ecosystem

Styling:

* Tailwind CSS
* shadcn/ui
* Framer Motion

State Management:

* TanStack Query
* Zustand

Forms:

* React Hook Form
* Zod

Maps:

* Google Maps JavaScript API or Mapbox (Google Maps generally offers better coverage and routing in Nigeria)

---

## Backend

**Node.js + NestJS (TypeScript)**

Why:

* End-to-end TypeScript reduces context switching.
* NestJS provides a scalable, modular architecture suited for multi-role applications.
* Excellent support for authentication, validation, WebSockets, and background jobs.

---

## Database

* PostgreSQL
* Prisma ORM

---

## Authentication

*Next Auth

## File Storage

* Cloudinary (food images)

---

## Email API

* Resend

Use Resend for:

* OTP emails
* Welcome emails
* Order confirmations
* Password reset
* Vendor onboarding

---

## Payments (Nigeria)

Recommended:

* Paystack
* Moniepoint (future)
* Flutterwave

---

## Real-Time

* Socket.IO
* Redis

For:

* Live order updates
* Vendor notifications
* Order tracking

---

## Caching

* Redis

---

## Background Jobs

* BullMQ

---

## Deployment

Frontend

* Vercel

Backend

* Vercel

Database

* Neon (PostgreSQL)

Images

*Uploadthing

---

# 17. API Overview

## Consumer APIs

* Register
* Login
* Search vendors
* Get nearby vendors
* Get vendor details
* Browse menu
* Add to cart
* Checkout
* Place order
* View orders
* Leave review

## Vendor APIs

* Create store
* Update profile
* Manage menu
* Accept/reject order
* Update order status
* View analytics
* Manage business hours

## Admin APIs

* Manage users
* Manage vendors
* Moderate reviews
* Configure platform settings
* View platform analytics

---

# 18. Non-Functional Requirements

* Mobile-first responsive design
* WCAG AA accessibility
* Page load under 2 seconds on 4G
* Offline support for recently viewed menus (via PWA)
* Optimized for low-bandwidth connections
* Secure authentication with JWT and refresh tokens
* Horizontal scalability for future growth

---

# 19. Future Roadmap

**Phase 2**

* Delivery rider application
* Live GPS order tracking
* Scheduled orders
* Promo codes and referral system
* Loyalty rewards
* In-app chat between customers and vendors

**Phase 3**

* AI-powered meal recommendations
* Subscription meal plans
* Corporate catering
* Multi-vendor group ordering
* Vendor inventory forecasting

## Programming Language Recommendation

Given your stack (PostgreSQL, Resend, and a modern web application), I recommend using **TypeScript across the entire application**.

* **Frontend:** Next.js 15 + React + TypeScript
* **Backend:** NestJS + TypeScript
* **Database:** PostgreSQL + Prisma ORM
*

Using TypeScript end-to-end provides:

* Strong type safety and fewer runtime errors.
* Better developer productivity with autocomplete and refactoring.
* Shared types between frontend and backend (e.g., order models, API contracts).
* Easier maintenance as Foodsheet grows into a large multi-role platform.

This architecture is well suited for a scalable, production-ready marketplace and aligns with current best practices for building applications similar to Uber Eats, DoorDash, or Bolt Food while remaining optimized for the Nigerian market.

