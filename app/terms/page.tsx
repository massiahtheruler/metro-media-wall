import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata = { title: "Terms | Modern Media Walls" };

export default function TermsPage() {
  return <main className="subpage legal-page"><p className="fine-label">Modern Media Walls</p><h1>Terms of use</h1><p>Last updated: December 19, 2026</p><h2>Estimates and project information</h2><p>Prices and planning ranges shown on this site are estimates, not final quotes. Final pricing, materials, scope, installation requirements, scheduling, and availability are confirmed in writing after we review your project.</p><h2>Fireplace promotion</h2><p>The 50% fireplace offer applies only to eligible fireplace units purchased with a qualifying media wall and installation. It is valid through December 31, 2026, cannot be combined with other offers, and is subject to model availability and written confirmation.</p><h2>Website content</h2><p>Site content is provided for general planning purposes and may change without notice. Contact us before relying on a listed product, price, promotion, or availability.</p><h2>Contact</h2><p>Questions about these terms can be sent to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p><Link href="/home" className="text-link">Back to Modern Media Walls</Link></main>;
}
