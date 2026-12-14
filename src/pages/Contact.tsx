import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Helmet } from "react-helmet";
import { canonicalUrl } from "@/lib/env";
import { useRef, useState } from "react";
import { z } from "zod";

const limits = { name: 100, email: 254, subject: 120, message: 5000 };
const singleLine = (max: number) => z.string().max(max)
  .refine(value => !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value))
  .pipe(z.string().trim().min(1));

const formSchema = z.object({
  name: singleLine(limits.name),
  email: singleLine(limits.email).pipe(z.string().email()),
  subject: singleLine(limits.subject),
  message: z.string().max(limits.message).trim().min(1)
    .refine(value => !/\p{Cc}/u.test(value.replace(/[\r\n\t]/g, ""))),
});

const fieldErrors: Record<string, string> = {
  name: "Please provide a valid name (≤ 100 chars).",
  email: "Please provide a valid email address (≤ 254 chars).",
  subject: "Please provide a valid subject (≤ 120 chars).",
  message: "Please provide a valid message (≤ 5000 chars).",
};

const sendError = "We couldn't confirm delivery. Please try again later.";

export default function Contact() {
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("hp")) {
      toast.success("Thank you for your message!");
      form.reset();
      return;
    }
    const parsed = formSchema.safeParse(Object.fromEntries(data));
    if (!parsed.success) {
      const field = String(parsed.error.issues[0].path[0]);
      toast.error(fieldErrors[field] ?? "Please check the form fields and try again.");
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        signal: controller.signal,
        redirect: "error",
      });
      if (resp.status === 429) {
        toast.error("Too many messages. Please wait a minute and try again.");
      } else if (resp.status === 400) {
        toast.error("Please check the form fields and try again.");
      } else if (resp.ok && (await resp.json())?.ok === true) {
        toast.success("Message sent successfully. We'll get back to you soon.");
        form.reset();
      } else {
        toast.error(sendError);
      }
    } catch {
      toast.error(sendError);
    } finally {
      window.clearTimeout(timer);
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <Helmet>
          <title>Contact – Free Online Invoice Generator</title>
          <meta name="description" content="Contact us with questions about the free invoice generator." />
          <link rel="canonical" href={canonicalUrl("/contact")} />
        </Helmet>
        <h1 className="text-4xl font-bold mb-4 text-center">Contact Us</h1>
        <p className="text-muted-foreground text-center mb-12">
          Have questions about our free invoice generator? We'd love to hear from you.
        </p>

        <div className="bg-card p-8 rounded-lg shadow-lg border border-border">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Honeypot to deter bots */}
            <input type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden hidden />

            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Your name" maxLength={limits.name} required />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="your@email.com" maxLength={limits.email} required />
            </div>

            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" placeholder="What's this about?" maxLength={limits.subject} required />
            </div>

            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" placeholder="Tell us more..." rows={6} maxLength={limits.message} required />
            </div>

            <Button type="submit" className="w-full" disabled={submitting} aria-busy={submitting}>
              {submitting ? "Sending…" : "Send Message"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
