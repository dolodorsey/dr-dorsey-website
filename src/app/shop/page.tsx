import { getCollectionProducts, formatPrice, cartAddUrl, productPageUrl, CART_ORIGIN } from '@/lib/shopify';
import type { ShopifyProduct } from '@/lib/shopify';
import MerchWall from '@/components/merch/MerchWall';
import styles from '@/components/merch/merch.module.css';

export const revalidate = 60;

export const metadata = {
  title: 'The Shop — Dr. Dorsey',
  description: 'Hakuna Matata by Dr. Dorsey. Dr. Dorsey signature pieces. The Kollective essentials.',
};

const renderable = (p: ShopifyProduct) => Boolean(p.images?.[0]?.src && p.variants?.[0]?.id);

async function loadProducts() {
  const [dorseyRaw, kollectiveRaw] = await Promise.all([
    getCollectionProducts('dr-dorsey', 40),
    getCollectionProducts('kollective-1', 60),
  ]);

  const dorsey = dorseyRaw.filter(renderable);
  const kollective = kollectiveRaw.filter(renderable);

  const bookHero = dorsey.find(p =>
    p.tags?.some(t => t.trim() === 'brand:the_book') || /hakuna|matata/i.test(p.title)
  ) || null;
  const dorseyPieces = dorsey.filter(p => p.id !== bookHero?.id);

  return { bookHero, dorseyPieces, kollective };
}

export default async function ShopPage() {
  const { bookHero, dorseyPieces, kollective } = await loadProducts();

  return (
    <main className={styles.shop} data-house="dorsey">
      <nav className={styles.nav} aria-label="Shop">
        <a className={styles.back} href="/">Dr. Dorsey</a>
        <div className={styles.links}>
          {bookHero ? <a href="#book">The book</a> : null}
          {dorseyPieces.length ? <a href="#dorsey">Signature</a> : null}
          <a href="#kollective">The Kollective</a>
        </div>
        <a className={styles.bag} href={`${CART_ORIGIN}/cart`}>Bag</a>
      </nav>

      {bookHero && (
        <section className={styles.book} id="book">
          <div className={styles.bookArt}>
            <img src={bookHero.images[0].src} alt={bookHero.title} />
          </div>
          <div className={styles.bookCopy}>
            <p className={styles.byline}>The book by Dr. Dorsey</p>
            <h1>{bookHero.title.replace(/\s*[—–-]\s*by Dr\. Dorsey$/i, '')}</h1>
            <p className={styles.pitch}>Live for today, plan for tomorrow, party tonight. The mindset that built an empire, in your hands.</p>
            <div className={styles.bookBuy}>
              <span className={styles.price}>{formatPrice(bookHero.variants[0]?.price)}</span>
              <a className={styles.add} href={cartAddUrl(bookHero.variants[0]?.id)}>Add to bag</a>
              <a className={styles.more} href={productPageUrl(bookHero.handle)}>Read more</a>
            </div>
          </div>
        </section>
      )}

      {dorseyPieces.length > 0 && (
        <section id="dorsey">
          <header className={styles.head}><h2>Wear the mindset.</h2><p>Dr. Dorsey signature pieces.</p></header>
          <MerchWall products={dorseyPieces} empty="" />
        </section>
      )}

      <section id="kollective">
        <header className={styles.head}><h2>The enterprise, wearable.</h2><p>Official merch from The Kollective.</p></header>
        <MerchWall products={kollective} empty="The next Kollective release is on its way." />
        <p className={styles.toKollective}><a className={styles.more} href="https://thekollectivehospitality.com/shop">Enter The Kollective shop</a></p>
      </section>

      <footer className={styles.footer}>
        <p>Dr. Dorsey. A Kollective Hospitality Group brand, powered by BODEGA.</p>
        <div>
          <a href={`${CART_ORIGIN}/pages/contact`}>Contact</a>
          <a href={`${CART_ORIGIN}/policies/shipping-policy`}>Shipping</a>
          <a href={`${CART_ORIGIN}/policies/refund-policy`}>Returns</a>
        </div>
      </footer>
    </main>
  );
}
