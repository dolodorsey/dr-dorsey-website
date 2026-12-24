import DepartmentRibbon from "./DepartmentRibbon";
import OpsShell from "./OpsShell";
import "./ops.css";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return <><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet" /><OpsShell><DepartmentRibbon />{children}</OpsShell></>;
}
