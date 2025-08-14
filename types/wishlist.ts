export type WishlistItem = {
  id: string;
  product_variant_id?: string;
  wishlist_id?: string;
  created_at?: string;
  updated_at?: string;
  product_variant: { id: string; title: string };
};

export type Wishlist = {
  id: string;
  customer_id: string;
  sales_channel_id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  items: WishlistItem[];
};