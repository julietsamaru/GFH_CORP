
import { useState, type CSSProperties } from "react";

type VisualKind =
  | "fridge"
  | "washer"
  | "aircon"
  | "cooker"
  | "purifier"
  | "kettle"
  | "blender"
  | "freezer"
  | "vacuum"
  | "handheld"
  | "microwave";

const VISUAL_BY_SKU: Record<string, VisualKind> = {
  "GFA-K-R500": "fridge",
  "GFA-L-W9FL": "washer",
  "GFA-C-AC24": "aircon",
  "GFA-K-IH3": "cooker",
  "GFA-C-AP360": "purifier",
  "GFA-S-K1500": "kettle",
  "GFA-S-BL2P": "blender",
  "GFA-K-CF650": "freezer",
  "GFA-L-W6TT": "washer",
  "GFA-C-WA18": "aircon",
  "GFA-P-IPL1": "handheld",
  "GFA-L-VC22": "vacuum",
  "GFA-P-HD22": "handheld",
  "GFA-K-MW25": "microwave",
};

function visualFor(product: {
  sku: string;
  category?: string;
  visual?: VisualKind;
}): VisualKind {
  if (product.visual) return product.visual;

  if (VISUAL_BY_SKU[product.sku]) {
    return VISUAL_BY_SKU[product.sku];
  }

  const category = product.category?.toLowerCase() ?? "";

  if (category.includes("laundry")) return "washer";

  if (
    category.includes("cooling") ||
    category.includes("air")
  ) {
    return "aircon";
  }

  if (category.includes("small")) return "kettle";

  return "cooker";
}

export function ProductVisual({
  product,
  compact = false,
  height,
  width,
}: {
  product: {
    name: string;
    sku: string;
    category?: string;
    visual?: VisualKind;
    image?: string | null;
  };
  compact?: boolean;
  height?: number;
  width?: number | string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const style: CSSProperties = {
    position: "relative",
    overflow: "hidden",
    ...(height ? { height } : {}),
    ...(width ? { width } : {}),
  };

  const imageUrl = product.image?.trim();

  const showImage = Boolean(imageUrl) && !imageFailed;

  return (
    <div
      className={`product-visual visual-${visualFor(product)}${
        compact ? " compact" : ""
      }`}
      style={style}
      role="img"
      aria-label={product.name}
    >
      {showImage ? (
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          onError={() => {
            console.error(
              "Could not load product image:",
              product.name,
              imageUrl
            );
            setImageFailed(true);
          }}
          style={{
            position: "relative",
            zIndex: 10,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            backgroundColor: "#ffffff",
          }}
        />
      ) : (
        <>
          <span />
          <i />
          <b />
        </>
      )}
    </div>
  );
}
