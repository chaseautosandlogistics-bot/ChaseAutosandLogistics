import { Quote } from "lucide-react";
import { Rating } from "@/components/ui/Feedback";
import { initials } from "@/lib/utils";

const TESTIMONIALS = [
  {
    name: "Adaeze Okafor",
    role: "Lagos",
    rating: 5,
    quote:
      "My imported SUV arrived in flawless condition and ahead of schedule. The preorder deposit process was seamless and the team kept me updated throughout.",
  },
  {
    name: "Ibrahim Musa",
    role: "Abuja",
    rating: 5,
    quote:
      "Bought a premium laptop and a smartwatch here. Genuine products, fair prices and delivery to Abuja in two days. Chase Autos and Logistics is now my go-to.",
  },
  {
    name: "Chinelo Eze",
    role: "Port Harcourt",
    rating: 4,
    quote:
      "Excellent customer support. They helped me compare EVs and handled my payment securely. Highly recommended for anyone buying their first EV.",
  },
];

export function Testimonials() {
  return (
    <section className="bg-brand-light py-16 lg:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-red">
            Testimonials
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Loved by customers nationwide
          </h2>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="card flex flex-col p-6 shadow-card"
            >
              <Quote className="h-8 w-8 text-brand-red/30" />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-navy-700">
                {testimonial.quote}
              </blockquote>
              <div className="mt-5">
                <Rating value={testimonial.rating} />
              </div>
              <figcaption className="mt-4 flex items-center gap-3 border-t border-navy-100 pt-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                  {initials(testimonial.name)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-navy-900">
                    {testimonial.name}
                  </span>
                  <span className="block text-xs text-navy-400">
                    {testimonial.role}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
