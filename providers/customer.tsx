"use client" // include with Next.js 13+

import { 
  createContext, 
  useContext, 
  useEffect, 
  useState,
} from "react"
import { HttpTypes } from "@medusajs/types"
import { sdk } from "@/services/sdk-client";

type CustomerContextType = {
  customer: HttpTypes.StoreCustomer | undefined
  setCustomer: React.Dispatch<
    React.SetStateAction<HttpTypes.StoreCustomer | undefined>
  >
}

const CustomerContext = createContext<CustomerContextType | null>(null)

type CustomerProviderProps = {
  children: React.ReactNode
}

export const CustomerProvider = ({
  children,
}: CustomerProviderProps) => {
  const [customer, setCustomer] = useState<
    HttpTypes.StoreCustomer
  >()

  useEffect(() => {
    if (customer) {
      return
    }

    sdk.store.customer.retrieve()
    .then(({ customer }) => {
      setCustomer(customer)
    })
    .catch((err) => {
      // customer isn't logged in
    })
  }, [])

  return (
    <CustomerContext.Provider value={{
      customer,
      setCustomer,
    }}>
      {children}
    </CustomerContext.Provider>
  )
}

export const useCustomer = () => {
  const context = useContext(CustomerContext)

  if (!context) {
    throw new Error("useCustomer must be used within a CustomerProvider")
  }

  return context
}