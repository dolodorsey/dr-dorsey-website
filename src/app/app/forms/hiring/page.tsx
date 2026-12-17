import type { Metadata } from "next";
import HiringHub from "./HiringHub";

export const metadata: Metadata = {
  title: "Work or Volunteer with The Kollective",
  description: "One application for S.O.S., American Track & Field, Sole Exchange, STUSH and The Kollective. Call center, street team, Superheros, project managers and volunteers.",
  alternates: { canonical: "/app/forms/hiring" },
  openGraph: {
    title: "Work or Volunteer with The Kollective",
    description: "Call center, street team, Superheros, project managers and volunteers. One application for every Kollective company.",
    url: "/app/forms/hiring",
  },
};

export default function Page() {
  return <HiringHub initialPath="work" />;
}
