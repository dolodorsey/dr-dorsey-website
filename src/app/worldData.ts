import { motion, type MotionAsset } from '@/lib/motion';

export type World = {
  title: string;
  eyebrow: string;
  intro: string;
  image: string;
  items: {
    title: string;
    eyebrow: string;
    detail: string;
    href: string;
    image?: string;
    /** Animated cover. Overrides the name-based lookup in MotionCover. */
    animation?: MotionAsset;
  }[];
  /** Animated world strip. Assets come from the hosted motion library. */
  videos?: { title: string; animation: MotionAsset; href: string }[];
};

export const worlds: Record<string, World> = {
  links: {
    title: 'EVERY PUBLIC DOOR.',
    eyebrow: 'The Dr. Dorsey links',
    intro: 'A single command page for what is live, what to buy, where to apply, and how to reach the right part of the enterprise.',
    image: '/dorsey/rooftop.jpg',
    items: [
      { title: '111ATL', eyebrow: 'Live now', detail: 'Current Atlanta events, tables, birthdays, RSVP, and VIP access.', href: 'https://111atl.com' },
      { title: 'The Kollective', eyebrow: 'Enterprise', detail: 'Open the complete ecosystem and interactive Entity Universe.', href: 'https://thekollectivehospitality.com' },
      { title: 'Hakuna Matata', eyebrow: 'The book', detail: 'Buy the founder’s field manual for living now and building next.', href: 'https://bodgeaworldwide.myshopify.com/products/hakuna-matata-by-dr-dorsey' },
      { title: 'Forms', eyebrow: 'Take action', detail: 'Strategy, speaking, sponsorship, media, hiring, vendors, and more.', href: '/forms' },
      { title: 'Directory', eyebrow: 'Companies', detail: 'Search the official managed enterprise registry.', href: '/directory' },
      { title: 'Instagram', eyebrow: 'Follow', detail: 'Current founder work, moments, and perspective.', href: 'https://instagram.com/dolodorsey' },
    ],
  },
  store: {
    title: 'THE PORTFOLIO, IN HAND.',
    eyebrow: 'Shop / wear / read / drink',
    intro: 'Products built with an identity: fashion, founder media, premium water, and energy.',
    image: '/dorsey/book-office.png',
    items: [
      { title: 'Hakuna Matata', eyebrow: 'Book', detail: 'The mindset behind the machine.', href: 'https://bodgeaworldwide.myshopify.com/products/hakuna-matata-by-dr-dorsey', image: '/dorsey/book-cover.png' },
      { title: 'STUSH', eyebrow: 'Fashion', detail: 'Original apparel and elevated streetwear.', href: 'https://stushusa.com', image: '/dorsey/current/stush-fashion.jpg' },
      { title: 'Pronto Energy', eyebrow: 'Beverages', detail: 'An active energy brand designed for movement.', href: 'https://prontoenergydrink.com', image: '/dorsey/current/pronto-energy.jpg' },
      { title: 'Infinity Water', eyebrow: 'Premium water', detail: 'An active premium-water brand at the intersection of hydration and hospitality.', href: 'https://watertoinfinity.com', image: '/dorsey/current/infinity-water.jpg' },
    ],
  },
  upcoming: {
    title: 'IN FOCUS.', eyebrow: 'Current work', intro: 'Explore the current portfolio.', image:'/dorsey/architect.webp',
    items: [
      {title:'Current Focus', eyebrow:'Companies', detail:'Explore our current work.', href:'/companies#focus-current'},
      {title:'The OGs', eyebrow:'Atlanta', detail:'Restaurants and nightlife.', href:'/companies#focus-staples'},
      {title:'Official merch', eyebrow:'Shop', detail:'Shop The Kollective.', href:'/shop'},
    ],
  },
  network: {
    title:'THE NETWORK.', eyebrow:'Sports / entertainment / venues', intro:'Explore our public brands.', image:'/dorsey/enterprise.webp',
    items:[
      {title:'Member’s Elite',eyebrow:'Sports',detail:'Leagues and training.',href:'https://thememberselite.com',image:'https://thememberselite.com/me-logo.webp'},
      {title:'The Memory Machine',eyebrow:'Venues',detail:'Custom photo experiences.',href:'https://memory-machine-sigma.vercel.app',image:'https://memory-machine-sigma.vercel.app/memory-machine-v4/hero.webp'},
      {title:'Casper Group',eyebrow:'Food',detail:'Restaurant brands.',href:'https://caspergroupworldwide.com'},
    ],
    videos:[{title:'Good Times',animation:motion.goodTimes,href:'https://www.thegoodtimesworldwide.com'},{title:'S.O.S.',animation:motion.sos,href:'https://superherosonstandby.com'}],
  },
  team: {
    title: 'FOUNDER-LED. NETWORK-POWERED.',
    eyebrow: 'Team / specialists / operators',
    intro: 'The enterprise assembles the right specialists around each world while preserving one founder-led direction and one standard.',
    image: '/dorsey/profile.webp',
    items: [
      { title: 'Dr. Dorsey', eyebrow: 'Founder & CEO', detail: 'Enterprise vision, architecture, culture, and strategic direction.', href: '/forms/consultation' },
      { title: 'Hospitality Operations', eyebrow: 'Operators', detail: 'Venue, food, licensing, guest experience, and execution.', href: '/forms/hiring_inquiry' },
      { title: 'Creative & Culture', eyebrow: 'Identity', detail: 'Brand worlds, campaigns, programming, and storytelling.', href: '/forms/what_you_do' },
      { title: 'Technology & Product', eyebrow: 'Systems', detail: 'Platforms, consumer experiences, data, and enterprise tools.', href: '/forms/what_you_do' },
      { title: 'Partnership Network', eyebrow: 'Growth', detail: 'Sponsors, vendors, specialists, properties, and collaborators.', href: '/forms/sponsor' },
    ],
  },
};
