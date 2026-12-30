import Link from "next/link";
import { ArrowRight, Bot, CalendarCheck, CreditCard, Leaf, Recycle, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThreeBannerLazy } from "@/components/shared/three-banner-loader";

const steps = [
  {
    icon: CalendarCheck,
    title: "1. Request a pickup",
    text: "Choose your waste categories, estimate the weight, and pick a time that works for you.",
  },
  {
    icon: Truck,
    title: "2. We collect it",
    text: "A CleanLoop operator arrives at your door and records the actual weight of every item.",
  },
  {
    icon: CreditCard,
    title: "3. Pay securely",
    text: "Pay the exact fee online. The amount is calculated from real weight, not guesses.",
  },
  {
    icon: Recycle,
    title: "4. It gets recycled",
    text: "Every collection is sorted into recyclable and non-recyclable material and logged.",
  },
];

const features = [
  {
    icon: ShieldCheck,
    title: "Fair, verified pricing",
    text: "You pay for the weight we actually collect. Each payment is verified on our server.",
  },
  {
    icon: Bot,
    title: "AI waste assistant",
    text: "Not sure where old electronics or broken glass go? Ask the CleanLoop assistant.",
  },
  {
    icon: Leaf,
    title: "Track your impact",
    text: "See how much of your waste was recycled instead of going to landfill.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <section className="relative isolate overflow-hidden bg-brand-gradient text-white">
        <div className="absolute inset-0 opacity-90">
          <ThreeBannerLazy />
        </div>
        <div className="relative mx-auto flex min-h-[520px] w-full max-w-6xl flex-col items-start justify-center gap-6 px-4 py-20 sm:px-6">
          <Badge className="border-white/20 bg-white/10 text-white backdrop-blur">
            <Leaf data-icon="inline-start" />
            Smart waste collection & recycling
          </Badge>
          <h1 className="max-w-2xl text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Your waste, collected on time and recycled right.
          </h1>
          <p className="max-w-xl text-balance text-base text-emerald-50/90 sm:text-lg">
            CleanLoop connects homes and businesses with local collection operators. Request a pickup,
            pay for the real weight, and follow every kilogram to the recycling center.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-white text-[#143526] hover:bg-emerald-50">
              <Link href="/register">
                Request a pickup
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/services">See how it works</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight">Pickup to recycling in four steps</h2>
          <p className="mt-3 text-muted-foreground">
            No phone calls, no hidden fees. Everything happens in one simple dashboard.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <Card key={step.title} className="h-full">
              <CardHeader>
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <step.icon className="size-5" />
                </span>
                <CardTitle className="mt-2 text-base">{step.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{step.text}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center">
          <div className="flex flex-col gap-4">
            <h2 className="text-balance text-3xl font-semibold tracking-tight">
              Built for cleaner neighborhoods
            </h2>
            <p className="text-muted-foreground">
              CleanLoop gives customers, operators, and city teams one shared view of every collection —
              from the first request to the final recycling record.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Customers</Badge>
              <Badge variant="secondary">Operators</Badge>
              <Badge variant="secondary">Admins</Badge>
            </div>
            <div className="flex items-center gap-6 pt-2">
              <div>
                <p className="text-2xl font-semibold text-brand-forest dark:text-brand-leaf">4</p>
                <p className="text-xs text-muted-foreground">pickup steps</p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-brand-forest dark:text-brand-leaf">100%</p>
                <p className="text-xs text-muted-foreground">weight-based billing</p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-brand-forest dark:text-brand-leaf">24/7</p>
                <p className="text-xs text-muted-foreground">AI waste help</p>
              </div>
            </div>
          </div>
          <div className="grid gap-4">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardContent className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <feature.icon className="size-5" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="font-medium">{feature.title}</p>
                    <p className="text-sm text-muted-foreground">{feature.text}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-gradient px-6 py-10 text-white sm:flex-row sm:items-center sm:px-10">
          <div className="flex flex-col gap-2">
            <h2 className="text-balance text-2xl font-semibold tracking-tight">
              Ready to clear out your recyclables?
            </h2>
            <p className="max-w-xl text-emerald-50/90">
              Create a free account, choose your categories, and book a pickup in under two minutes.
            </p>
          </div>
          <Button asChild size="lg" className="bg-white text-[#143526] hover:bg-emerald-50">
            <Link href="/register">
              Create free account
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
