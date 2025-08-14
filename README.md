# Philio Homes Gluestack Test

This project is a React Native/Expo application for Philo Homes, utilizing Gluestack UI and Medusa for backend services. It features authentication, a style quiz, wishlist functionality, and checkout/payment flows.

---

## 📁 Project Structure

```
philo-gluestack-test/
├── app/
│   ├── index.tsx
│   ├── modal.tsx
│   ├── (protected)/
│   │   ├── quiz.tsx
│   ├── tabs/
│   │   ├── (tabs)/
│   │   │   ├── tab1.tsx
│   │   │   ├── tab2.tsx
│   │   │   └── _layout.tsx
│   │   └── _layout.tsx
│   └── _layout.tsx
├── components/
│   ├── EditScreenInfo.tsx
│   └── ui/
│       ├── button.tsx
│       ├── center.tsx
│       ├── checkbox.tsx
│       ├── divider.tsx
│       ├── form-control.tsx
│       ├── heading.tsx
│       ├── icon.tsx
│       ├── image.tsx
│       ├── input.tsx
│       ├── text.tsx
│       ├── textarea.tsx
│       ├── vstack.tsx
│       ├── view.tsx
├── services/
│   └── medusaAuth.js
├── lib/
│   └── data/
│       └── quiz.ts
├── types/
│   ├── quiz.ts
│   └── wishlist.ts
├── assets/
│   └── images/
│       └── Philo_Homes_Logo.png
└── README.md
```

---

## 🗂️ Folder & File Overview

### `app/`
Main application screens and navigation.
- **index.tsx**: Home screen, authentication entry points.
- **modal.tsx**: Modal overlays.
- **(protected)/quiz.tsx**: Protected route for the style quiz.
- **tabs/**: Tab navigation structure.
  - **(tabs)/tab1.tsx, tab2.tsx**: Individual tab screens.
  - **_layout.tsx**: Layout for tabs.
- **_layout.tsx**: Global layout wrapper.

### `components/`
Reusable UI components.
- **EditScreenInfo.tsx**: Utility/info component.
- **ui/**: Gluestack UI wrappers (buttons, inputs, icons, etc.).

### `services/`
Backend service integrations.
- **medusaAuth.js**: Medusa authentication and SDK setup.

### `lib/data/`
Data fetching and submission logic.
- **quiz.ts**: Fetch and submit quiz answers.

### `types/`
TypeScript types for API responses and app data.
- **quiz.ts**: Types for quiz questions and answers.
- **wishlist.ts**: Types for wishlist items.

### `assets/images/`
Static image assets.
- **Philo_Homes_Logo.png**: App logo.

---

## Features

- **Authentication**: Login, registration, and protected routes.
- **Style Quiz**: Multi-step quiz with single-select, multi-select, and free-response questions.
- **Wishlist**: Wishlist item management (see `types/wishlist.ts`).
- **Checkout/Payment**: Payment flow integration.
- **Tab Navigation**: Organized screens for easy navigation.
- **Gluestack UI**: Consistent, customizable UI components.

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Start the development server**
   ```bash
   npx expo start
   ```
3. **Run on device IOS**
   - Use Expo Go. And Press "i" to run on IOS.

---

## Notes

- **Environment Variables**: Backend URLs and API keys are managed via `.env` and referenced in `services/medusaAuth.js`.
- **Type Safety**: All API responses and data structures are strongly typed in `types/`.
- **Customization**: UI components are easily customizable via Gluestack.

---

## 👤 Author

Rexell Kurniawan @ Desai Accelerator
