import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react"
import { HttpTypes } from "@medusajs/types"
import { useRegion } from "./region"
import { sdk } from "@/services/sdk-client";
import AsyncStorage from "@react-native-async-storage/async-storage"

type CartContextType = {
  cart?: HttpTypes.StoreCart
  setCart: React.Dispatch<
    React.SetStateAction<HttpTypes.StoreCart | undefined>
  >
  refreshCart: () => void
}

const CartContext = createContext<CartContextType | null>(null)

type CartProviderProps = {
  children: React.ReactNode
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const [cart, setCart] = useState<HttpTypes.StoreCart>()
  const { region } = useRegion()

  useEffect(() => {
    if (cart || !region) {
      return
    }

    const getOrCreateCart = async () => {
      const cartId = await AsyncStorage.getItem("cart_id")
      if (!cartId) {
        // create a cart
        const { cart: dataCart } = await sdk.store.cart.create({
          region_id: region.id,
        })
        await AsyncStorage.setItem("cart_id", dataCart.id)
        setCart(dataCart)
      } else {
        // retrieve cart
        const { cart: dataCart } = await sdk.store.cart.retrieve(cartId)
        setCart(dataCart)
      }
    }

    getOrCreateCart()
  }, [cart, region])

  const refreshCart = async () => {
    await AsyncStorage.removeItem("cart_id")
    setCart(undefined)
  }

  return (
    <CartContext.Provider value={{
      cart,
      setCart,
      refreshCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }

  return context
}