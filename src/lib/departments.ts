import { motion, type MotionAsset } from '@/lib/motion';
import { atfFilm, membersFilm } from './public-lineup';
import { pruneNames } from '@/lib/roster';

export type Department = {
  title: string;
  eyebrow: string;
  detail: string;
  sample: string[];
  href: string;
  cta: string;
  animations: MotionAsset[];
};

const allDepartments: Department[] = [
  {
    title: 'Nightlife / Events / Activations',
    eyebrow: 'Nightlife · Events · Cultural IP',
    detail: 'Discover Atlanta nightlife, live events and sports.',
    sample: ["GOOD TIMES","American Track & Field","Member’s Elite","Opium ATL"],
    href: '/events',
    cta: 'Open nightlife and events',
    animations: [motion.goodTimes, atfFilm, membersFilm, motion.opium],
  },
  {
    title: 'Staples',
    eyebrow: 'Flagship Brands',
    detail: 'The original restaurants and nightlife brands of The Kollective.',
    sample: ["Goodfellas Pizza & Wings","Hungry AF","Opium ATL","Sea Salt ATL","Tulum ATL"],
    href: '/companies#focus-staples',
    cta: 'Explore the staples',
    animations: [motion.goodfellas, motion.hungryAf],
  },
  {
    title: 'Dorsey / Kollective',
    eyebrow: 'Founder & Enterprise',
    detail: 'Meet the founder and explore The Kollective.',
    sample: ["Dr. Dorsey","The Kollective","Hakuna Matata"],
    href: '/companies',
    cta: 'Enter the enterprise',
    animations: [motion.drDorsey, motion.hakunaMatata],
  },
  {
    title: 'Our Apps',
    eyebrow: 'Platforms & Intelligence',
    detail: 'Find a night out or get roadside assistance.',
    sample: ["GOOD TIMES","S.O.S."],
    href: '/companies#focus-current',
    cta: 'Explore our apps',
    animations: [motion.goodTimes, motion.sos],
  },

  {
    title: 'Products / Clothing',
    eyebrow: 'Commerce',
    detail: 'Official merch and clothing collections.',
    sample: ["Kollective Merch","STUSH","FĚNYX","BODEGA"],
    href: '/companies#focus-products',
    cta: 'Shop the portfolio',
    animations: [motion.stush, motion.bodega],
  },

  {
    title: 'Beverages',
    eyebrow: 'Consumer Products',
    detail: 'Explore our beverage brands.',
    sample: ["BEVCO INTL.","Infinity Water","Pronto Energy"],
    href: '/companies#focus-beverages',
    cta: 'Explore beverages',
    animations: [motion.infinityWater, motion.pronto],
  },
  {
    title: 'Change the World',
    eyebrow: 'Impact & Community',
    detail: 'Donate gently worn sneakers or host a collection.',
    sample: ["Sole Exchange"],
    href: 'https://sole-exchange-website.vercel.app',
    cta: 'Enter the impact network',
    animations: [motion.soleExchange],
  },

];

export const departments: Department[] = allDepartments
  .map((department) => ({
    ...department,
    // Nightlife sample names are hand-curated promoted events, not entity
    // registry names — skip pruning so current-season events show even when
    // they are hidden from the standalone company-card grid.
    sample: department.href === '/events'
      ? department.sample
      : pruneNames(department.sample),
  }))
  .filter((department) => department.sample.length > 0);