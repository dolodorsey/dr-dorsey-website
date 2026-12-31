import { eventMotion } from '@/lib/event-motion';
import { motion, type MotionAsset } from '@/lib/motion';

export const CHAMPAGNE_BALL_TICKETS = 'https://www.eventbrite.com/e/champagne-ball-new-year-black-tie-tickets-1998051720482';

export type SeasonEvent = {
  title: string;
  /** Long date line shown above the title. */
  date: string;
  shortDate: string;
  description: string;
  href: string;
  cta: string;
  badge: string;
  animation: MotionAsset;
};

/**
 * The currently promoted season, in date order. This list is static: remove an
 * event here once its date has passed.
 */
export const kollectiveSeason: SeasonEvent[] = [
  {
    title: 'Santa in Atlanta',
    date: 'Tuesday, December 22, 2026',
    shortDate: 'DEC 22',
    description: 'The holiday season in Atlanta. RSVP for event details and access updates.',
    href: '/app/forms/rsvp?event=Santa%20in%20Atlanta',
    cta: 'RSVP',
    badge: 'Holiday',
    animation: motion.kollectiveGlobal,
  },
  {
    title: 'Champagne Ball',
    date: 'Thursday, December 31, 2026, Atlanta',
    shortDate: 'DEC 31',
    description: 'The last toast of the year — black-tie energy, champagne hospitality and a polished chapter designed to close 2026 correctly.',
    href: CHAMPAGNE_BALL_TICKETS,
    cta: 'Get tickets',
    badge: 'NYE',
    animation: eventMotion.champagneBall,
  },
];
