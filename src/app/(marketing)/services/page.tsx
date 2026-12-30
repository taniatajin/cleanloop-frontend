import Link from "next/link";
import { CheckCircle2, Recycle, Truck, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Services" };

const services = [
  {
    icon: Truck,
    title: "Scheduled waste pickup",
    points: [
      "Choose a date and a time slot that suits you",
      "Track request status from approval to collection",
      "Collector records the actual weight at your door",
    ],
  },
  {
    icon: Wallet,
    title: "Weight-based billing",
    points: [
      "See the estimated fee before the pickup",
      "Final fee is calculated from real weights",
      "Pay online through a secure payment gateway",
    ],
  },
  {
    icon: Recycle,
    title: "Recycling records",
    points: [
      "Every category is sorted into recyclable and non-recyclable",
      "Records are linked to your collection",
      "Completed requests show full recycling details",
    ],
  },
  {
    icon: Sparkles,
    title: "AI waste assistant",
    points: [
      "Ask how to sort tricky items",
      "Understand accepted categories and prices",
      "Get quick help inside your customer dashboard",
    ],
  },
];

export default function ServicesPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-3">
        <h1 className="text-balance text-3xl font-semibold tracking-tight">Our services</h1>
        <p className="max-w-2xl text-muted-foreground">
          One service for every step — from the request form to the recycling report.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {services.map((service) => (
          <Card key={service.title}>
            <CardHeader>
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <service.icon className="size-5" />
              </span>
              <CardTitle className="mt-2">{service.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {service.points.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-leaf" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/register">Request a pickup</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/waste-categories">Browse waste categories</Link>
        </Button>
      </div>
    </div>
  );
}
