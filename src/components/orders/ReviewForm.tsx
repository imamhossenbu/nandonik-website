"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { StarInput } from "@/components/ui/Stars";
import { sendReview, type MyReview } from "@/lib/actions/reviews";

interface Props {
  orderId: string;
  productId: string;
  /** What this buyer wrote before. */
  mine?: MyReview | null;
  onSent: (review: MyReview) => void;
  onCancel: () => void;
}

/** Stars and words for one bought product; the shop approves it before it shows. */
export function ReviewForm({ orderId, productId, mine, onSent, onCancel }: Props) {
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [body, setBody] = useState(mine?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const id = `review-${productId}`;

  const send = async () => {
    setBusy(true);
    const r = await sendReview({ orderId, productId, rating, body }).catch(() => ({ ok: false as const, error: "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন", fields: undefined }));
    setBusy(false);
    if (!r.ok) return setErrors(r.fields ?? { root: r.error });
    setErrors({});
    onSent({ productId, rating, body: body.trim(), status: "pending" });
  };

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); send(); }} className="space-y-3 px-1 pt-4 pb-1">
      <div>
        <StarInput value={rating} onChange={setRating} invalid={!!errors.rating} />
        {errors.rating && <p role="alert" className="mt-1 text-sm text-rose-600">{errors.rating}</p>}
      </div>
      <FormField id={id} label="কেমন লেগেছে?" error={errors.body} hint="আপনার নাম আর জেলাসহ সাইটে দেখাবে, আমরা দেখে অনুমোদন করার পর">
        <textarea id={id} rows={3} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="যেমন: মান কেমন, ছবির সঙ্গে মিলেছে কি না, আবার কিনবেন কি না" aria-invalid={!!errors.body} className={inputClass(false, "min-h-28")} />
      </FormField>
      {errors.root && <p role="alert" className="text-sm text-rose-600">{errors.root}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="cta" size="sm" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} রিভিউ পাঠান</Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>থাক</Button>
      </div>
    </form>
  );
}
