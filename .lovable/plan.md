

# Checks Spares — Professional Auto Spare Parts Website

## Overview
A clean, minimal, blue & white themed auto spare parts e-commerce website with smooth animations, full Supabase backend, and admin panel.

## Design System
- **Colors**: Primary Blue (#2563EB), White backgrounds, Dark text, Light gray accents
- **Style**: Clean & minimal, professional typography, smooth fade/slide animations
- **Font**: Inter for body, bold headings with tracking

## Pages

### 1. **Home Page**
- Animated hero banner with search bar ("Find Your Part")
- Featured categories grid (13 categories with icons & hover effects)
- Popular/trending products carousel
- Why Choose Us section (quality, fast delivery, warranty)
- Brands we carry section
- Newsletter signup footer

### 2. **Shop / All Products**
- Sidebar filters: Category, Price range, Brand, Compatibility
- Product grid with sort options (price, popularity, newest)
- Pagination
- Quick-view hover cards

### 3. **Category Pages** (13 categories)
- Engine & Drivetrain, Suspension & Steering, Brake System, Electrical & Electronics, Body & Exterior, Interior & Comfort, Cooling & HVAC, Exhaust & Emission Control, Tires & Wheels, Maintenance & Service Parts, Fasteners & Hardware, Tools & Workshop, Special/Performance Parts
- Each with banner, subcategory filters, product grid

### 4. **Product Detail Page**
- Image gallery, specs table, pricing
- Add to cart with quantity selector
- Vehicle compatibility checker
- Related products carousel
- Customer reviews section

### 5. **Cart Page**
- Item list with quantity controls
- Price summary with shipping estimate
- Checkout flow (address → payment → confirmation)

### 6. **Order Tracking**
- Order lookup by order number/email
- Status timeline (Confirmed → Processing → Shipped → Delivered)

### 7. **About Us**
- Company story, mission, team
- Stats (parts sold, happy customers, years in business)

### 8. **Contact Us**
- Contact form, Google Maps embed
- Phone, email, address, working hours

### 9. **Admin Panel** (protected)
- Dashboard with sales stats & charts
- Product management (CRUD)
- Order management
- Category management
- Customer list

## Backend (Supabase)
- **Tables**: products, categories, orders, order_items, customers/profiles, reviews, cart_items
- **Auth**: Email/password signup & login
- **RLS**: Secure policies for admin vs customer access
- **Storage**: Product images bucket

## Animations & Effects
- Scroll-triggered fade-in animations
- Hover scale effects on product cards
- Smooth page transitions
- Animated counters on stats
- Loading skeletons

## Navigation
- Sticky header with logo, search, category mega-menu, cart icon with badge, user menu
- Mobile responsive hamburger menu
- Footer with links, social icons, contact info

