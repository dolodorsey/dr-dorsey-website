import type { Metadata } from "next";
import HiringHub from "../hiring/HiringHub";

export const metadata: Metadata = {
  title: "Volunteer with The Kollective",
  description: "Volunteer with Sole Exchange, American Track & Field and The Kollective's community projects.",
  alternates: { canonical: "/app/forms/volunteer" },
};

export default function Page() {
  return <HiringHub initialPath="volunteer" />;
}
