// utils/checkoutSteps.ts
export const checkoutSteps = ["email", "address", "shipping", "payment", "complete"] as const;
export type ActiveTab = typeof checkoutSteps[number];

export const getNextStep = (step: ActiveTab): ActiveTab | null => {
  const index = checkoutSteps.indexOf(step);
  return checkoutSteps[index + 1] ?? null;
};
