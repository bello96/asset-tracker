import { useContext } from "react";
import { AssetContext } from "./AssetContextDefinition";

export function useAssets() {
  const context = useContext(AssetContext);
  if (context === undefined) {
    throw new Error("useAssets must be used within an AssetProvider");
  }
  return context;
}
