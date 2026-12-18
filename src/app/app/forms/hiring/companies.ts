// One list drives the whole hiring + volunteer page.
// Order here is the order on the page. The Kollective stays first.
// To add a company later, add one object to COMPANIES. Nothing else changes.
// Only put real, confirmed facts in `happening` — this page is public.

export type Path = "work" | "volunteer";

export type Role = {
  id: string;
  name: string;
  detail: string;
  where: "Atlanta" | "Remote OK" | "Atlanta + remote";
  path: Path;
};

export type Company = {
  key: string; // also stored as the submission's brand_key
  name: string;
  short: string;
  tagline: string;
  descriptor: string; // short line under the name on its card
  image: string; // card photo (logo is part of the photo unless `wordmark`/`overlay` is set)
  tile: string; // small square logo
  wordmark?: string; // text logo laid over the photo
  overlay?: string; // logo image laid over the photo
  video?: string; // looping company animation (replaces the photo + overlays on cards)
  poster?: string; // still frame shown while the animation loads
  explore: string; // line in "Explore our companies"
  accent: string;
  status: string;
  happening: string[];
  links: { label: string; href: string }[];
  roles: Role[];
};

export const PHONE_DISPLAY = "470-786-4292";
export const PHONE_TEL = "+14707864292";
export const CONTACT_NAME = "Pops";
export const SOS_APP_URL = "https://superherosonstandby.com/app";
export const SOS_HERO_URL = "https://sosatl.com";

const callCenter = (detail: string): Role => ({ id: "call-center", name: "Call Center", detail, where: "Remote OK", path: "work" });
const streetTeam = (detail: string): Role => ({ id: "street-team", name: "Canvassing Street Team", detail, where: "Atlanta", path: "work" });
const projectManager = (detail: string): Role => ({ id: "project-manager", name: "Project Manager", detail, where: "Atlanta + remote", path: "work" });

export const COMPANIES: Company[] = [
  {
    key: "the_kollective",
    name: "The Kollective Hospitality Group",
    short: "The Kollective",
    descriptor: "Hospitality & ventures",
    image: "/careers/card-kollective.jpg",
    video: "/careers/anim-kollective.mp4",
    poster: "/careers/anim-kollective.jpg",
    tile: "/careers/tile-kollective.jpg",
    overlay: "/careers/kollective-emblem.png",
    explore: "thekollectivehospitality.com",
    tagline: "The group behind it all.",
    accent: "#d8b04c",
    status: "Hiring now",
    happening: [
      "The Atlanta group behind Tulum, Sea Salt, Goodfellas, Hungry AF and Opium.",
      "Now hiring for our restaurants, bars and events: kitchen, bar, floor, DJs, promoters and managers.",
      "Home of S.O.S., American Track & Field, Sole Exchange and STUSH.",
    ],
    links: [{ label: "thekollectivehospitality.com", href: "https://www.thekollectivehospitality.com" }],
    roles: [
      { id: "general-manager", name: "General Manager", detail: "Run a restaurant or venue: staff, service, standards and the numbers.", where: "Atlanta", path: "work" },
      { id: "chef-cook", name: "Chef / Cook", detail: "Run the kitchen or work the line at our restaurants.", where: "Atlanta", path: "work" },
      { id: "bartender", name: "Bartender", detail: "Make the drinks and run the bar at our restaurants and events.", where: "Atlanta", path: "work" },
      { id: "barback", name: "Barback", detail: "Keep the bar stocked, iced and moving on busy nights.", where: "Atlanta", path: "work" },
      { id: "waitress", name: "Waitress / Server", detail: "Take care of guests on the floor at our restaurants.", where: "Atlanta", path: "work" },
      { id: "dj", name: "DJ", detail: "Play our restaurants, brunches, nights and events.", where: "Atlanta", path: "work" },
      { id: "promoter", name: "Promoter", detail: "Fill the room. Bring guests to our restaurants, nights and events.", where: "Atlanta", path: "work" },
      { id: "marketing-agent", name: "Marketing Agent", detail: "Market Kollective brands: social media, partnerships and campaigns.", where: "Atlanta + remote", path: "work" },
      callCenter("Make calls for any Kollective company. Work from anywhere."),
      streetTeam("Promote Kollective companies and events around Atlanta."),
      projectManager("Run projects across the Kollective companies."),
      { id: "community", name: "Community Projects", detail: "Help with giveaways, drives and community days.", where: "Atlanta", path: "volunteer" },
    ],
  },
  {
    key: "sos",
    name: "S.O.S. — Superheros On Standby",
    short: "S.O.S.",
    descriptor: "Roadside assistance",
    image: "/careers/card-sos.jpg",
    video: "/careers/anim-sos.mp4",
    poster: "/careers/anim-sos.jpg",
    tile: "/careers/tile-sos.jpg",
    explore: "Get the S.O.S. app",
    tagline: "Roadside help in Atlanta, 24/7.",
    accent: "#e0322b",
    status: "Hiring now",
    happening: [
      "Tow, gas, jump, flat tire and lockout help across Atlanta, 24/7.",
      "Live on the web now. Get the app at superherosonstandby.com.",
      "Launch event on MLK Day, Monday, January 18, 2027.",
    ],
    links: [
      { label: "Get the S.O.S. app", href: SOS_APP_URL },
      { label: "Become a Superhero", href: SOS_HERO_URL },
      { label: "@superheros.onstandby", href: "https://instagram.com/superheros.onstandby" },
    ],
    roles: [
      callCenter("Call drivers and roadside businesses, sign people up, book meetings. Work from anywhere."),
      streetTeam("Out in Atlanta signing up drivers, gas stations, apartments and businesses face to face."),
      { id: "superhero", name: "Superhero", detail: "Do roadside jobs and get paid: tow, gas, jump, flat tire, lockout. Use your own vehicle.", where: "Atlanta", path: "work" },
      projectManager("Run a side of town or a team. Keep callers, canvassers and Superheros on target."),
    ],
  },
  {
    key: "atf",
    name: "American Track & Field",
    short: "American Track & Field",
    descriptor: "Professional track & field",
    image: "/careers/card-atf.jpg",
    video: "/careers/anim-atf.mp4",
    poster: "/careers/anim-atf.jpg",
    tile: "/careers/tile-atf.jpg",
    explore: "americantnf.com",
    tagline: "The Fastest Show in America.",
    accent: "#2f6bff",
    status: "Hiring now",
    happening: [
      "A city-based professional track and field league with 20 founding teams.",
      "Athlete sign-ups open February 1, 2027.",
      "Opening day is May 8, 2027.",
    ],
    links: [
      { label: "americantnf.com", href: "https://americantnf.com" },
      { label: "@americantnf", href: "https://instagram.com/americantnf" },
    ],
    roles: [
      callCenter("Call track clubs, schools, coaches and sponsors. Work from anywhere."),
      streetTeam("Get the word out at meets, schools and events around Atlanta."),
      projectManager("Help run a city, a team launch or league operations."),
      { id: "community-outreach", name: "Community and School Outreach", detail: "Help connect ATF with track clubs, schools and families.", where: "Atlanta + remote", path: "volunteer" },
    ],
  },
  {
    key: "sole_exchange",
    name: "Sole Exchange",
    short: "Sole Exchange",
    descriptor: "Air Force One shoe drive",
    image: "/careers/card-sole-exchange.jpg",
    video: "/careers/anim-sole-exchange.mp4",
    poster: "/careers/anim-sole-exchange.jpg",
    tile: "/careers/tile-sole-exchange.jpg",
    explore: "Explore the shoe drive",
    tagline: "The Air Force One Drive.",
    accent: "#f2f0ea",
    status: "Volunteers needed",
    happening: [
      "A sneaker drive that puts fresh shoes on kids who need them.",
      "Our Christmas push is happening right now.",
    ],
    links: [],
    roles: [
      { id: "collection", name: "Shoe Collection", detail: "Help collect and pick up donated sneakers.", where: "Atlanta", path: "volunteer" },
      { id: "sort-distribute", name: "Sorting and Giveaways", detail: "Sort sizes and hand out shoes at giveaway days.", where: "Atlanta", path: "volunteer" },
      { id: "community-outreach", name: "Community Outreach", detail: "Bring in schools, churches, barbershops and donors.", where: "Atlanta + remote", path: "volunteer" },
      streetTeam("Spread the word and set up drop-off spots around Atlanta."),
      projectManager("Run a drive, a giveaway day or the donor list."),
    ],
  },
  {
    key: "stush",
    name: "STUSH",
    short: "STUSH",
    descriptor: "Fashion & lifestyle",
    image: "/careers/card-stush.jpg",
    video: "/careers/anim-stush.mp4",
    poster: "/careers/anim-stush.jpg",
    tile: "",
    wordmark: "STUSH",
    explore: "stushusa.com",
    tagline: "From Atlanta. For the world.",
    accent: "#c9a86a",
    status: "Hiring now",
    happening: [
      "An Atlanta fashion house making limited pieces.",
      "Shop the collection at stushusa.com.",
    ],
    links: [{ label: "stushusa.com", href: "https://stushusa.com" }],
    roles: [
      streetTeam("Represent STUSH at pop-ups, events and around the city."),
      projectManager("Help run drops, pop-ups and the ambassador program."),
    ],
  },
];

export const ANY_COMPANY: Company = {
  key: "any",
  name: "Wherever I fit",
  short: "Anywhere",
  descriptor: "Pops will place you",
  image: "",
  tile: "/careers/tile-kollective.jpg",
  explore: "",
  tagline: "Not sure yet? We'll place you.",
  accent: "#d8b04c",
  status: "Open",
  happening: ["Tell us what you're good at. Pops will match you with the right company."],
  links: [],
  roles: [],
};

export function rolesFor(company: Company, path: Path): Role[] {
  if (company.key !== "any") return company.roles.filter((role) => role.path === path);
  const seen = new Map<string, Role>();
  for (const c of COMPANIES) for (const role of c.roles) if (role.path === path && !seen.has(role.id)) seen.set(role.id, role);
  return Array.from(seen.values());
}

export function companyHas(company: Company, path: Path) {
  return company.key === "any" || company.roles.some((role) => role.path === path);
}
