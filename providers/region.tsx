import { createContext, useContext, useEffect, useState } from "react"
import { HttpTypes } from "@medusajs/types"
import { sdk } from "@/services/sdk-client";
import AsyncStorage from "@react-native-async-storage/async-storage"

type RegionContextType = {
  region?: HttpTypes.StoreRegion
  regions: HttpTypes.StoreRegion[]
  setRegion: React.Dispatch<React.SetStateAction<HttpTypes.StoreRegion | undefined>>
}

const RegionContext = createContext<RegionContextType | null>(null)

export const RegionProvider = ({ children }: { children: React.ReactNode }) => {
  const [regions, setRegions] = useState<HttpTypes.StoreRegion[]>([])
  const [region, setRegion] = useState<HttpTypes.StoreRegion>()

  useEffect(() => {
    if (regions.length) return;
    sdk.store.region.list().then(({ regions }) => setRegions(regions))
  }, [])

  useEffect(() => {
    const loadRegion = async () => {
      if (region) {
        await AsyncStorage.setItem("region_id", region.id)
        return
      }

      const regionId = await AsyncStorage.getItem("region_id")

      if (!regionId && regions.length) {
        setRegion(regions[0])
      } else if (regionId) {
        sdk.store.region.retrieve(regionId).then(({ region }) => {
          setRegion(region)
        })
      }
    }

    loadRegion()
  }, [region, regions])

  return (
    <RegionContext.Provider value={{ region, regions, setRegion }}>
      {children}
    </RegionContext.Provider>
  )
}

export const useRegion = () => {
  const context = useContext(RegionContext)
  if (!context) {
    throw new Error("useRegion must be used within a RegionProvider")
  }
  return context
}
