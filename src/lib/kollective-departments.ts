import type { Department } from '@/lib/departments';
import { atfFilm, membersFilm } from './public-lineup';
import { motion } from '@/lib/motion';

/** The department grid for thekollectivehospitality.com: promoted and active only. */
export const kollectiveDepartments: Department[] = [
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
    animations: [motion.opium, motion.seaSaltAlt, motion.tulum, motion.hungryAf],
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
