import { motion, type MotionAsset } from './motion';
export const atfFilm: MotionAsset = {src:'/tap/motion/atf.mp4',poster:'/tap/motion/atf.jpg',orientation:'landscape'};
export const membersFilm: MotionAsset = {
  src:'https://dzlmtvodpyhetvektfuo.supabase.co/storage/v1/object/public/brand-graphics/kollective/animations/MEMBERS_ELITE_ANI.mp4',
  poster:'https://thememberselite.com/me-logo.webp',orientation:'landscape'
};
export const now = [
  {title:'S.O.S.', date:'Roadside assistance', shortDate:'ATL', description:'Get help on the road in Atlanta or apply to become a Superhero.', href:'https://superherosonstandby.com', cta:'Explore S.O.S.', badge:'Services', animation:motion.sos},
  {title:'American Track & Field', date:'Sports', shortDate:'ATF', description:'Explore the teams and connect as an athlete, coach or fan.', href:'https://americantnf.com', cta:'Explore the league', badge:'Track & field', animation:atfFilm},
  {title:'Good Times', date:'Atlanta nightlife', shortDate:'ATL', description:'Find a place to go and see what’s happening around Atlanta.', href:'https://www.thegoodtimesworldwide.com', cta:'Explore Atlanta', badge:'Nightlife', animation:motion.goodTimes},
  {title:'Sole Exchange', date:'Community', shortDate:'Give', description:'Donate gently worn sneakers or help host a collection.', href:'https://sole-exchange-website.vercel.app', cta:'Get involved', badge:'Community', animation:motion.soleExchange},
];
export const events = [
  now[2], now[1],
  {title:'Member’s Elite', date:'Sports', shortDate:'Sports', description:'Explore leagues, training and sports management.', href:'https://thememberselite.com', cta:'Explore programs', badge:'Sports', animation:membersFilm},
  {title:'Opium ATL', date:'Atlanta nightlife', shortDate:'ATL', description:'Explore events and reservations at Opium ATL.', href:'https://opiumatl.com', cta:'Visit Opium', badge:'Nightlife', animation:motion.opium},
];
