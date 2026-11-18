import Link from "next/link";
import {
  Car,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import type { IWebsiteSettings } from "@/models/WebsiteSettings";

const shopLinks = [
  { href: "/cars", label: "Browse Cars" },
  { href: "/electronics", label: "Browse Electronics" },
  { href: "/cars?category=Electric+Cars", label: "Electric Vehicles" },
  { href: "/cars?category=Luxury+Cars", label: "Luxury Cars" },
];

const companyLinks = [
  { href: "/about-us", label: "About Us" },
  { href: "/why-us", label: "Why Choose Us" },
  { href: "/support", label: "Support" },
  { href: "/support#faq", label: "FAQs" },
];

const accountLinks = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Create Account" },
  { href: "/dashboard", label: "My Dashboard" },
  { href: "/support#track", label: "Track Order" },
];

export function SiteFooter({ settings }: { settings: IWebsiteSettings }) {
  const socials = [
    { href: settings.socialLinks?.facebook, icon: Facebook },
    { href: settings.socialLinks?.instagram, icon: Instagram },
    { href: settings.socialLinks?.twitter, icon: Twitter },
    { href: settings.socialLinks?.linkedin, icon: Linkedin },
    { href: settings.socialLinks?.youtube, icon: Youtube },
  ].filter((s) => s.href);

  return (
    <footer className="bg-navy-900 text-navy-100">
      <div className="border-b border-white/10">
        <div className="container-page grid gap-6 py-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Stay ahead of every drop
            </h2>
            <p className="mt-2 max-w-lg text-sm text-navy-300">
              Subscribe for new arrivals, EV launches and exclusive deals on
              imported vehicles and premium electronics.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red text-white">
              <Car className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold text-white">
              {settings.siteName}
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-300">
            {settings.slogan} — a premium marketplace for imported vehicles,
            smart cars, EVs, luxury automobiles and quality electronics.
          </p>
          <div className="mt-6 space-y-2 text-sm text-navy-300">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-red" /> {settings.address}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-brand-red" /> {settings.contactPhone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand-red" /> {settings.contactEmail}
            </p>
          </div>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, icon: Icon }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-brand-red"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        <FooterColumn title="Shop" links={shopLinks} />
        <FooterColumn title="Company" links={companyLinks} />
        <FooterColumn title="Account" links={accountLinks} />
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-navy-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. All rights
            reserved.
          </p>
          <p>Secure payments powered by Paystack · NGN</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-sm text-navy-300 transition hover:text-brand-red"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
