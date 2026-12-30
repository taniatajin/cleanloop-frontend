import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-3">
        <h1 className="text-balance text-3xl font-semibold tracking-tight">About CleanLoop</h1>
        <p className="text-muted-foreground">
          CleanLoop is a smart waste collection and recycling platform. We make it easy for people to
          get rid of waste responsibly, and easy for local teams to collect and recycle it.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Our mission</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Keep recyclable material out of landfills. Give every household a trusted pickup service with
            clear, fair pricing based on real weight.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>How we do it</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Customers request pickups. Trained operators record the real weight at the door. Payments are
            verified server-side, and every collection ends with a recycling record.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Transparency</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            You see the estimated fee before the pickup and the final fee after collection. Nothing is
            charged until the operator confirms the actual weights.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Our promise</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Every collection is logged. You can see how much waste was recycled and how much was not.
          </CardContent>
        </Card>
      </div>

      <div>
        <Button asChild>
          <Link href="/register">Join CleanLoop</Link>
        </Button>
      </div>
    </div>
  );
}
