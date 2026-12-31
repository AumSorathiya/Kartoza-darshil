import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types/commerce";

interface ProductGridProps {
  products: Product[];
  /** How many leading cards should load their image eagerly. */
  eagerCount?: number;
  className?: string;
  label?: string;
  sizes?: string;
}

export function ProductGrid({ products, eagerCount = 4, className = "", label, sizes }: ProductGridProps) {
  return (
    <ul className={`product-grid ${className}`.trim()} aria-label={label}>
      {products.map((product, index) => (
        <li key={product.id} className="product-grid__item">
          <ProductCard
            product={product}
            priority={index < eagerCount}
            sizes={sizes ?? (index < 3 ? "(min-width: 1200px) 25vw, (min-width: 760px) 33vw, 50vw" : undefined)}
          />
        </li>
      ))}
    </ul>
  );
}
