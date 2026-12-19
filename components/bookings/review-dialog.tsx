"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** Leave a 1–5 star review for a completed booking. */
export function ReviewDialog({
  bookingId,
  trigger,
}: {
  bookingId: string;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      api.post(
        endpoints.bookings.review(bookingId),
        { rating, comment: comment.trim() },
        { redirectOn403: false },
      ),
    onSuccess: () => {
      toast.success("Thanks for your review!");
      setOpen(false);
      setComment("");
      setCommentError("");
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });

  const submit = () => {
    if (comment.trim().length < 3) {
      setCommentError("Please write a few words about your experience");
      return;
    }
    setCommentError("");
    mutation.mutate();
  };

  const shown = hovered || rating;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>How was your event?</DialogTitle>
          <DialogDescription>
            Your review helps other customers pick the right caterer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <span className="text-sm font-semibold text-ink-800">Your rating</span>
            <div
              className="mt-2 flex gap-1"
              onMouseLeave={() => setHovered(0)}
              role="radiogroup"
              aria-label="Star rating"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value > 1 ? "s" : ""}`}
                  onMouseEnter={() => setHovered(value)}
                  onFocus={() => setHovered(value)}
                  onClick={() => setRating(value)}
                  className="rounded p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "size-7",
                      value <= shown
                        ? "fill-saffron-400 text-saffron-400"
                        : "text-border",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <Field
            label="Your review"
            htmlFor="review-comment"
            error={commentError}
            required
          >
            <Textarea
              id="review-comment"
              rows={4}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Tell others about the food, service and timing…"
            />
          </Field>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Spinner className="mr-2 size-4" /> Submitting…
              </>
            ) : (
              "Submit review"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
