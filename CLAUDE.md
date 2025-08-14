# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Start development server**: `expo start` or `npm start`
- **Run on iOS**: `expo start --ios` (with dark mode: `DARK_MODE=media expo start --ios`)
- **Run on Android**: `expo start --android` (with dark mode: `DARK_MODE=media expo start --android`)
- **Run on Web**: `expo start --web` (with dark mode: `DARK_MODE=media expo start --web`)
- **Run tests**: `jest --watchAll` or `npm test`
- **Lint code**: `expo lint` or `npm run lint`

## Architecture Overview

This is a React Native/Expo application built with:

### Core Technologies
- **Expo Router**: File-based routing system using `app/` directory
- **Gluestack UI**: Component library with comprehensive UI components in `components/ui/`
- **Medusa JS SDK**: E-commerce backend integration for authentication, cart, and products
- **NativeWind/TailwindCSS**: Styling system with `global.css` and `tailwind.config.js`
- **TypeScript**: Strongly typed throughout with types in `types/` directory

### App Structure
- **`app/`**: File-based routing with Expo Router
  - `(auth)/`: Authentication screens (sign-in, sign-up, forgot-password, create-password)
  - `(protected)/`: Protected routes requiring authentication (products, profile, quiz, checkout, wishlist)
  - `(modals)/`: Modal overlays for products
  - `_layout.tsx`: Root layout with providers and theme setup

### Key Components
- **Providers**: Context providers in `providers/` for cart, customer, and region state
- **Services**: Backend integration in `services/` with Medusa SDK client
- **Data Layer**: API logic and data fetching in `lib/data/`
- **UI Components**: Gluestack UI wrappers and custom components in `components/`

### Authentication Flow
- Uses Medusa JS SDK with JWT token storage via AsyncStorage
- Registration and login handled in `services/medusaAuth.js`
- Customer state managed through `providers/customer.tsx`

### E-commerce Features
- **Cart Management**: Persistent cart state using AsyncStorage and Medusa cart API
- **Product Catalog**: Product browsing with modal overlays
- **Checkout Flow**: Multi-step checkout with address, shipping, and payment
- **Wishlist**: Customer wishlist functionality
- **Style Quiz**: Interactive quiz for product recommendations

### State Management
React Context providers wrap the app for:
- **CartProvider**: Cart state and operations
- **CustomerProvider**: Customer authentication and profile
- **RegionProvider**: Region/locale settings

### Environment Variables
Backend URLs and API keys are managed via environment variables:
- `EXPO_PUBLIC_MEDUSA_BACKEND_URL`
- `EXPO_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
- `EXPO_PUBLIC_STRIPE_PK` (for Stripe integration)

### Testing
- Uses Jest with `jest-expo` preset
- Test files should follow standard Jest conventions

## Important Implementation Notes

- All UI components are wrapped Gluestack UI components located in `components/ui/`
- Follow the existing pattern of using TypeScript interfaces from `types/` directory
- Authentication state is managed globally through CustomerProvider
- Cart state persists using AsyncStorage with cart_id key
- Medusa SDK client is configured in `services/sdk-client.ts`
- Environment variables must be prefixed with `EXPO_PUBLIC_` to be accessible in the app