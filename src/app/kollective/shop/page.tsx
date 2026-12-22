import { getCollectionProducts, CART_ORIGIN } from '@/lib/shopify';
import { isOffSite } from '@/lib/kollective-scope';
import MerchWall from '@/components/merch/MerchWall';
import styles from '@/components/merch/merch.module.css';

export const revalidate = 60;

export const metadata = {
  title: 'Shop The Kollective',
  description: 'Official merchandise from The Kollective Hospitality Group.',
};

export default async function KollectiveShopPage() {
  const raw = await getCollectionProducts('kollective-1', 80);
  const products = raw.filter((p) => Boolean(p.images?.[0]?.src && p.variants?.[0]?.id) && !isOffSite(p.title, p.handle));

  return (
    <main className={styles.shop} data-house="kollective">
      <nav className={styles.nav} aria-label="Shop">
        <a className={styles.back} href="/">The Kollective</a>
        <a className={styles.bag} href={`${CART_ORIGIN}/cart`}>Bag</a>
      </nav>

      <header className={styles.head}>
        <h1>The enterprise, wearable.</h1>
        <p>Official Kollective pieces. Checkout and shipping are handled by BODEGA.</p>
      </header>

      <MerchWall products={products} empty="The next Kollective release is on its way." />

      <footer className={styles.footer}>
        <p>The Kollective Hospitality Group</p>
        <div>
          <a href="https://doctordorsey.com/shop">Dr. Dorsey shop</a>
          <a href="https://bodegabodegabodega.com/shop?brand=kollective-1">BODEGA</a>
        </div>
      </footer>
    </main>
  );
}
