import { cartAddUrl, formatPrice, productPageUrl } from '@/lib/shopify';
import type { ShopifyProduct } from '@/lib/shopify';
import styles from './merch.module.css';

/** "BEVCO INTL — Portfolio Track Jacket" reads as a house and a piece, so set it that way. */
function splitTitle(title: string): { house: string | null; piece: string } {
  const [house, ...rest] = title.split(/\s+[—–]\s+/);
  return rest.length ? { house, piece: rest.join(' — ') } : { house: null, piece: title };
}

export default function MerchWall({ products, empty }: { products: ShopifyProduct[]; empty: string }) {
  if (!products.length) return <p className={styles.empty}>{empty}</p>;

  return (
    <ul className={styles.wall}>
      {products.map((product) => {
        const { house, piece } = splitTitle(product.title);
        const variant = product.variants?.[0];
        return (
          <li key={product.id} className={styles.piece}>
            <a className={styles.frame} href={productPageUrl(product.handle)} tabIndex={-1} aria-hidden="true">
              <img src={product.images[0].src} alt="" loading="lazy" />
            </a>
            <div className={styles.label}>
              {house ? <span className={styles.house}>{house}</span> : null}
              <a className={styles.name} href={productPageUrl(product.handle)}>{piece}</a>
              <div className={styles.buy}>
                <span className={styles.price}>{formatPrice(variant?.price)}</span>
                {variant?.id ? (
                  <a className={styles.add} href={cartAddUrl(variant.id)} aria-label={`Add ${piece} to bag`}>Add to bag</a>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export { styles as merchStyles };
