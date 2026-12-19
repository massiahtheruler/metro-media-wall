import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata = { title: "Privacy | Modern Media Walls" };

export default function PrivacyPage() {
  return <main className="subpage legal-page"><p className="fine-label">Modern Media Walls</p><h1>Privacy policy</h1><p>Last updated: December 19, 2026</p><h2>Information you share</h2><p>When you request an estimate, you may provide your name, email, phone number, project details, and address. We use that information to respond to your inquiry, prepare a quote, and coordinate services.</p><h2>How we use information</h2><p>We do not sell your personal information. We may use service providers to operate this website and deliver form submissions. Please do not submit sensitive personal information through this site.</p><h2>Contact</h2><p>Questions about privacy can be sent to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p><Link href="/home" className="text-link">Back to Modern Media Walls</Link></main>;
}
