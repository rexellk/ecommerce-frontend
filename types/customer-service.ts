export enum CUSTOMER_SERVICE_CATEGORIES {
  PARTNERSHIP = "partnership",
  PRODUCT_QUESTION = "product_question",
  SUPPORT = "support",
  ORDER = "order"
}

export type CustomerServiceFormSubmit = {
  first_name: string;
  last_name: string;
  company?: string;
  category: CUSTOMER_SERVICE_CATEGORIES;
  order_id?: string; // Should be required if category === ORDER (enforce in UI, not type)
  email: string;
  phone?: string;
  details: string;
};