import type { Metadata } from "next";
import HiringHub from "./HiringHub";

export const metadata: Metadata = {
  title: "Work or Volunteer with The Kollective",
  description: "One application for The Kollective, S.O.S., American Track & Field, Sole Exchange and STUSH. Chefs, cooks, bartenders, barbacks, servers, DJs, promoters, managers, marketing, call center, street team, Superheros and volunteers.",
  alternates: { canonical: "/app/forms/hiring" },
  openGraph: {
    title: "Work or Volunteer with The Kollective",
    description: "Restaurant, bar, nightlife, marketing, call center and street team jobs. One application for every Kollective company.",
    url: "/app/forms/hiring",
  },
};

export default function Page() {
  return <HiringHub initialPath="work" />;
}
