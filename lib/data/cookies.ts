import * as SecureStore from 'expo-secure-store';

// Auth Token
export const getAuthToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync('medusa_jwt');
};

export const setAuthToken = async (token: string) => {
  await SecureStore.setItemAsync('medusa_jwt', token);
};

export const removeAuthToken = async () => {
  await SecureStore.deleteItemAsync('medusa_jwt');
};

// Cart ID
export const getCartId = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync('medusa_cart_id');
};

export const setCartId = async (cartId: string) => {
  await SecureStore.setItemAsync('medusa_cart_id', cartId);
};

export const removeCartId = async () => {
  await SecureStore.deleteItemAsync('medusa_cart_id');
};

// Cache Tag (optional: usually not needed for RN, but included for parity)
export const getCacheTag = async (tag: string): Promise<string> => {
  const cacheId = await SecureStore.getItemAsync('medusa_cache_id');
  if (!cacheId) return "";
  return `${tag}-${cacheId}`;
};

export const setCacheId = async (cacheId: string) => {
  await SecureStore.setItemAsync('medusa_cache_id', cacheId);
};

export const removeCacheId = async () => {
  await SecureStore.deleteItemAsync('medusa_cache_id');
};

// Build headers for API requests
export const getAuthHeaders = async (): Promise<{ authorization: string } | {}> => {
  const token = await getAuthToken();
  if (!token) return {};
  return { authorization: `Bearer ${token}` };
};

export const revalidateTag = async (tag: string, callback?: () => void) => {
  // Example: Update a timestamp or version to force hooks to refetch.
  const ts = Date.now().toString();
  await SecureStore.setItemAsync(`revalidate_${tag}`, ts);
  // If callback provided, invoke to refresh UI or trigger refetch logic
  if (callback) callback();
};
