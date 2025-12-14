# Grocery Store Management System (POS + Inventory + Reporting)

A production-ready, scalable multi-tenant grocery store management system built with Next.js 15, TypeScript, and Supabase.

## Features

### Multi-Tenancy with Role-Based Access Control

The system supports three distinct roles:

#### SUPER_ADMIN (Platform Owner)
- Manage all stores and store owners
- View global platform metrics and analytics
- Configure global settings (default tax rates, currencies, themes)
- Access system-wide reports and statistics

#### ADMIN (Store Owner)
- Full control over their specific store
- Manage products, inventory, and pricing
- View store-specific sales and reports
- Create and manage cashier accounts
- Configure store settings (tax rate, currency, theme color)

#### CASHIER (On-Store Staff)
- Access to POS/billing interface only
- Create sales and process transactions
- Generate receipts
- View basic daily sales reports

### Core Functionality

#### Point of Sale (POS)
- Fast product search by name, SKU, or barcode
- Real-time cart management with quantity adjustments
- Automatic tax calculation
- Support for multiple payment methods
- Receipt generation
- Keyboard shortcuts for efficiency (F9 to complete sale)

#### Product Management
- Complete CRUD operations for products
- Barcode and SKU support
- Category and brand organization
- Purchase price and selling price tracking
- Stock level management with low-stock alerts
- Minimum stock level configuration
- Optional expiry date tracking

#### Inventory Management
- Real-time stock tracking
- Automatic stock updates on sales
- Stock movement history
- Low stock alerts and notifications
- Multi-category product organization

#### Sales & Reporting
- Daily sales summaries
- Transaction history with detailed invoice views
- Top-selling products analytics
- Stock level reports
- Revenue tracking per store

#### Theme System
- 5 color theme options: Blue, Red, Orange, Green, Black
- Customizable per store (ADMIN) or globally (SUPER_ADMIN)
- Consistent theming across all UI elements
- Responsive design for all screen sizes

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript
- **UI**: Tailwind CSS, shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (email/password)
- **Validation**: Zod schemas
- **Forms**: React Hook Form
- **Charts**: Recharts (for analytics)
- **Icons**: Lucide React

## Architecture

### Folder Structure

```
app/
├── (dashboard)/          # Dashboard layouts and pages
│   ├── admin/           # Super admin pages
│   ├── store/           # Store owner pages
│   ├── pos/             # Cashier POS pages
│   └── layout.tsx       # Shared dashboard layout
├── api/                 # API routes
├── login/              # Authentication pages
└── page.tsx            # Root redirect

lib/
├── actions/            # Server actions
│   ├── auth.ts
│   ├── products.ts
│   ├── sales.ts
│   └── stores.ts
├── auth/              # Auth helpers
├── supabase/          # Supabase client configs
├── utils/             # Utility functions
└── validations/       # Zod schemas

components/
├── layout/            # Layout components
├── products/          # Product components
└── ui/               # shadcn/ui components

types/
├── database.ts        # Database types
└── index.ts          # Application types
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env.local` file in the root directory:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Set up the database:
   - The database schema has already been created via Supabase migrations
   - Tables include: users, stores, products, sales, sale_items, stock_movements, store_settings, global_settings
   - Row Level Security (RLS) policies are configured for all tables

5. Create your first SUPER_ADMIN user:
   - Sign up through the Supabase dashboard or auth UI
   - Manually update the user role in the `users` table to 'SUPER_ADMIN'

6. Run the development server:
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Database Schema

### Users
- Stores user profiles with roles (SUPER_ADMIN, ADMIN, CASHIER)
- Links users to specific stores (except SUPER_ADMIN)

### Stores
- Multi-tenant store information
- Owner assignments, currency, tax rates
- Theme color configuration

### Products
- Product catalog per store
- SKU, barcode, category, brand
- Purchase and selling prices
- Stock quantity and minimum levels
- Optional expiry dates

### Sales & Sale Items
- Complete transaction records
- Line items with product details
- Payment method tracking
- Invoice generation

### Stock Movements
- Inventory tracking history
- Stock IN/OUT operations
- Reason tracking for audit trail

### Settings
- Store-specific settings (tax rate, currency, theme)
- Global platform settings (SUPER_ADMIN only)

## Security

### Row Level Security (RLS)

All tables have RLS enabled with policies ensuring:

- SUPER_ADMIN can access all data across stores
- ADMIN can only access their own store's data
- CASHIER can only access necessary data for POS operations
- Authentication required for all operations
- Ownership verification on all mutations

### Authentication

- Secure email/password authentication via Supabase Auth
- Session management with HTTP-only cookies
- Middleware-based route protection
- Role-based access control at both UI and API levels

## Key Features Implementation

### Theme System

The theme system uses CSS variables defined in `app/globals.css`:

```css
[data-theme='blue'] { --primary: 217 91% 60%; }
[data-theme='red'] { --primary: 0 84% 60%; }
[data-theme='orange'] { --primary: 25 95% 53%; }
[data-theme='green'] { --primary: 142 76% 36%; }
[data-theme='black'] { --primary: 0 0% 9%; }
```

Themes are applied via the `data-theme` attribute on the root element.

### POS Interface

Optimized for speed and keyboard usage:
- Real-time product search
- Quick add to cart
- Keyboard shortcuts (Enter to add, F9 to complete)
- Visual stock availability indicators
- Automatic calculations (subtotal, tax, total)

### Inventory Alerts

- Automatic low-stock detection (quantity <= min_stock_level)
- Dashboard widgets showing low-stock items
- Visual indicators (color-coded badges)
- Sorted by urgency

## API Routes

### Sales API
- `POST /api/sales` - Create new sale

### Server Actions

All data operations use Next.js Server Actions for type-safety and security:

- `lib/actions/auth.ts` - Authentication operations
- `lib/actions/products.ts` - Product CRUD operations
- `lib/actions/sales.ts` - Sales creation and retrieval
- `lib/actions/stores.ts` - Store management (SUPER_ADMIN)

## Scalability Considerations

- **Modular Architecture**: Clear separation of concerns with distinct layers
- **Server Components**: Efficient rendering with RSC where appropriate
- **Optimized Queries**: Database indexes on frequently queried columns
- **Type Safety**: Full TypeScript coverage prevents runtime errors
- **Reusable Components**: DRY principle throughout the codebase
- **Row-Level Security**: Database-level security for multi-tenancy
- **Validation**: Zod schemas ensure data integrity

## Future Enhancements

Potential additions for scaling:
- Multi-location support for store chains
- Advanced reporting with date ranges and filters
- Supplier management
- Purchase order system
- Customer loyalty programs
- Mobile app for on-the-go management
- Receipt printing integration
- Multiple payment methods (card, UPI, wallets)
- Invoice email delivery
- Export reports to PDF/Excel

## License

This project is proprietary software created for demonstration purposes.

## Support

For issues or questions, please refer to the documentation or contact the development team.
