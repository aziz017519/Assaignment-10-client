"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Send, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().optional(),
  subject: z.string().min(3, "Add a short subject"),
  message: z.string().min(10, "Tell us a little more (at least 10 characters)"),
});

type Values = z.infer<typeof schema>;

/** Contact form posting to POST /contact. */
export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
  });

  const onSubmit = async (values: Values) => {
    try {
      await api.post(endpoints.contact, values, { redirectOn403: false });
      toast.success("Thanks! We'll get back to you within one business day.");
      reset();
    } catch {
      toast.error("Couldn't send your message — please email us directly.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-soft sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="contact-name" required error={errors.name?.message}>
          <Input
            id="contact-name"
            autoComplete="name"
            placeholder="Ayesha Rahman"
            {...register("name")}
          />
        </Field>
        <Field label="Email" htmlFor="contact-email" required error={errors.email?.message}>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone (optional)" htmlFor="contact-phone" error={errors.phone?.message}>
          <Input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+880 1XXX XXXXXX"
            {...register("phone")}
          />
        </Field>
        <Field label="Subject" htmlFor="contact-subject" required error={errors.subject?.message}>
          <Input
            id="contact-subject"
            placeholder="Booking enquiry for a wedding"
            {...register("subject")}
          />
        </Field>
      </div>

      <Field label="Message" htmlFor="contact-message" required error={errors.message?.message}>
        <Textarea
          id="contact-message"
          rows={6}
          placeholder="Tell us about your event, guest count and preferred date…"
          {...register("message")}
        />
      </Field>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            <Send className="mr-2 size-4" aria-hidden /> Send message
          </>
        )}
      </Button>
    </form>
  );
}
