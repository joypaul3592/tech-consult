import type { Metadata } from "next";
import SiteApp from "@/components/site/SiteApp";

export const metadata: Metadata = {
  title: "Admin Portal | Tech Consult BD",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <SiteApp area="admin" />;
}
