"use client";

import { MapPin, Navigation } from "lucide-react";
import { useMemo } from "react";
import { Combobox, type ComboOption } from "@/components/ui/Combobox";
import { FormField } from "@/components/ui/FormField";
import { DISTRICTS, DISTRICT_EN } from "@/data/districts";
import { UPAZILAS } from "@/data/upazilas";
import { getDeliveryCharge } from "@/lib/utils/delivery";
import { useShop } from "@/lib/shop-data";
import { formatPrice } from "@/lib/utils/format";

interface Props {
  district: string;
  upazila: string;
  /** Called with the new district; the caller should clear the upazila when it changes. */
  onDistrictChange: (v: string) => void;
  onUpazilaChange: (v: string) => void;
  districtError?: string;
  upazilaError?: string;
  /** Show each district's delivery charge in the list. */
  showCharges?: boolean;
}

/** District + upazila/thana pickers: searchable in Bangla or English, upazila limited to the chosen district. */
export function LocationPicker({ district, upazila, onDistrictChange, onUpazilaChange, districtError, upazilaError, showCharges }: Props) {
  const charges = useShop().settings.deliveryCharge;
  const districtOptions = useMemo<ComboOption[]>(
    () => DISTRICTS.map((d) => ({ value: d, label: d, keywords: DISTRICT_EN[d], hint: showCharges ? formatPrice(getDeliveryCharge(d, charges)) : undefined })),
    [showCharges, charges],
  );
  const upazilaOptions = useMemo<ComboOption[]>(
    () => (UPAZILAS[district] ?? []).map(([bn, en, kind]) => ({ value: bn, label: bn, keywords: en, hint: kind === "city" ? "সিটি" : undefined })),
    [district],
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id="district" label="জেলা" error={districtError}>
        <Combobox
          id="district"
          icon={MapPin}
          value={district}
          onChange={onDistrictChange}
          options={districtOptions}
          placeholder="জেলা বাছাই করুন"
          searchable
          searchPlaceholder="জেলা খুঁজুন… (বাংলা বা English)"
          invalid={!!districtError}
        />
      </FormField>
      <FormField id="upazila" label="উপজেলা / থানা" error={upazilaError}>
        <Combobox
          id="upazila"
          icon={Navigation}
          value={upazila}
          onChange={onUpazilaChange}
          options={upazilaOptions}
          disabled={!district}
          placeholder={district ? "উপজেলা / থানা বাছাই করুন" : "আগে জেলা বাছাই করুন"}
          searchable
          searchPlaceholder="উপজেলা খুঁজুন… (বাংলা বা English)"
          invalid={!!upazilaError}
        />
      </FormField>
    </div>
  );
}
