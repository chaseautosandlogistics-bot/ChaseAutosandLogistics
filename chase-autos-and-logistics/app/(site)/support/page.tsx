import {
  MessageCircle,
  Mail,
  PackageSearch,
  Phone,
  Ticket,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/marketing/PageHero";
import { FaqAccordion, type FaqItem } from "@/components/marketing/FaqAccordion";
import { ContactForm } from "@/components/marketing/ContactForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { getSettingsSafe } from "@/lib/queries";

export const metadata = buildMetadata({
  title: "Support",
  description:
    "Get help with your Chase Autos and Logistics orders, deliveries and preorders. Track orders, reach our team or open a support ticket.",
  path: "/support",
  keywords: [
    "Chase Autos support",
    "track order Nigeria",
    "car delivery help",
    "customer support Lagos",
  ],
});

const FAQS: FaqItem[] = [
  {
    question: "How do I track my order?",
    answer:
      "Sign in and open your dashboard, then go to Orders for live status updates. You can also use the Track Order link above to jump straight there. Preorders follow the same tracking flow.",
  },
  {
    question: "Which payment methods do you accept?",
    answer:
      "All payments are processed securely through Paystack. You can pay by card, bank transfer or USSD. Full payments and preorder deposits are both supported.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "In-stock items are typically dispatched within 24–48 hours. Delivery timelines depend on your location, and preorder items follow the estimated delivery window shown on the product page.",
  },
  {
    question: "How do preorders and deposits work?",
    answer:
      "Reserve an in-demand item with a deposit to lock in your place. You'll be notified when it's ready and can pay the balance at your pace before dispatch.",
  },
  {
    question: "Are your vehicles and electronics verified?",
    answer:
      "Yes. Every vehicle and device is inspected and authenticated before listing, and applicable electronics carry their manufacturer warranty.",
  },
  {
    question: "What if there's a problem with my order?",
    answer:
      "Open a support ticket and our team will respond promptly. You can also use the contact form below — guests are welcome to reach out without an account.",
  },
];

export default async function SupportPage() {
  const settings = await getSettingsSafe();

  const whatsappNumber = (settings.contactPhone || "").replace(/[^\d]/g, "");
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hello Chase Autos and Logistics, I'd like some help with an order."
  )}`;

  const quickHelp = [
    {
      icon: PackageSearch,
      title: "Track your order",
      description:
        "View live status, delivery updates and preorder progress in your dashboard.",
      href: "/dashboard/orders",
      label: "Go to orders",
      external: false,
    },
    {
      icon: Phone,
      title: "Call us",
      description: settings.contactPhone,
      href: `tel:${(settings.contactPhone || "").replace(/\s/g, "")}`,
      label: "Call now",
      external: false,
    },
    {
      icon: Mail,
      title: "Email us",
      description: settings.contactEmail,
      href: `mailto:${settings.contactEmail}`,
      label: "Send email",
      external: false,
    },
    {
      icon: MessageCircle,
      title: "WhatsApp",
      description: "Chat with our team for quick answers.",
      href: whatsappHref,
      label: "Start chat",
      external: true,
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", url: "/" },
            { name: "Support", url: "/support" },
          ]),
          faqJsonLd(FAQS),
        ]}
      />
      <PageHero
        eyebrow="Support Centre"
        title="We're here to help, every step of the way"
        description="Track an order, reach our team or find quick answers. Whatever you need, Chase Autos and Logistics support is a click or a call away."
      >
        <div className="flex flex-wrap gap-3">
          <Button href="#faq" variant="outline" size="lg">
            Browse FAQs
          </Button>
          <Button href="#contact" size="lg">
            Contact us
          </Button>
        </div>
      </PageHero>

      {/* Quick help */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge bg-navy-50 text-navy-700">Quick help</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Pick the fastest way to get sorted
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {quickHelp.map(({ icon: Icon, title, description, href, label, external }) => (
              <div key={title} className="card flex h-full flex-col p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-navy-900">
                  {title}
                </h3>
                <p className="mt-2 flex-1 break-words text-sm leading-relaxed text-navy-500">
                  {description}
                </p>
                <a
                  href={href}
                  {...(external
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                  className="mt-5 text-sm font-semibold text-brand-red transition hover:text-brand-redDark"
                >
                  {label} →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 bg-navy-50 py-16 sm:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <span className="badge bg-white text-navy-700">FAQs</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-500 sm:text-base">
              Can&apos;t find what you&apos;re looking for? Reach out using the
              contact form and our team will respond promptly.
            </p>
            <div className="mt-6">
              <Button href="#contact" variant="outline">
                Ask a question
              </Button>
            </div>
          </div>

          <FaqAccordion items={FAQS} />
        </div>
      </section>

      {/* Contact / ticket */}
      <section id="contact" className="scroll-mt-24 py-16 sm:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div>
            <span className="badge bg-navy-50 text-navy-700">Contact us</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Send us a message
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-500 sm:text-base">
              Fill in the form and we&apos;ll get back to you as soon as
              possible. Guests are welcome — no account required.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>

          <div className="rounded-2xl bg-navy p-8 text-white shadow-strong">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red text-white">
              <Ticket className="h-6 w-6" />
            </span>
            <h3 className="mt-6 font-display text-xl font-bold text-white">
              Open a support ticket
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-navy-200">
              Signed in? Log a ticket to track your issue end-to-end and get
              updates as our team works on it.
            </p>
            <div className="mt-6 space-y-3">
              <Button href="/dashboard/tickets" className="w-full" size="lg">
                Go to my tickets
              </Button>
              <Button
                href="/login?redirect=%2Fdashboard%2Ftickets"
                variant="outline"
                className="w-full"
                size="lg"
              >
                Sign in to continue
              </Button>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-navy-400">
              Not signed in? No problem — just use the contact form and we&apos;ll
              create a ticket on your behalf.
            </p>

            <div className="mt-8 space-y-3 border-t border-white/10 pt-6 text-sm text-navy-200">
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-red" />{" "}
                {settings.contactPhone}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-red" />{" "}
                {settings.contactEmail}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
