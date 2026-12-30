import { Mail, MapPin, Phone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-3">
        <h1 className="text-balance text-3xl font-semibold tracking-tight">Contact CleanLoop</h1>
        <p className="text-muted-foreground">
          Need help with a pickup, payment, or recycling record? Reach our support team.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <Mail className="size-5 text-brand-leaf" />
            <CardTitle className="mt-2 text-base">Email</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">support@cleanloop.com</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Phone className="size-5 text-brand-leaf" />
            <CardTitle className="mt-2 text-base">Phone</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">+880 1700-000000</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <MapPin className="size-5 text-brand-leaf" />
            <CardTitle className="mt-2 text-base">Office</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Dhaka, Bangladesh</CardContent>
        </Card>
      </div>
      <p className="text-sm text-muted-foreground">
        Signed-in customers can also use the AI waste assistant inside the dashboard for quick sorting
        questions.
      </p>
    </div>
  );
}
