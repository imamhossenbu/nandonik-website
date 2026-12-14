export interface Review {
  id: string;
  name: string;
  district: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** Product slug the review is about. */
  productSlug: string;
  productName: string;
  /**
   * true = placeholder written for the design. The section labels them as samples so
   * customers are never shown invented reviews as real. Replace with real customer
   * reviews (phase 2 loads them from Supabase) and set sample to false.
   */
  sample: boolean;
}

export const REVIEWS: Review[] = [
  { id: "r1", name: "তানভীর আহমেদ", district: "ঢাকা", rating: 5, text: "আতরের ঘ্রাণ সারাদিন থাকে। প্যাকেজিংও খুব সুন্দর ছিল, পরদিনই হাতে পেয়েছি।", productSlug: "mishk-amber-attar", productName: "মিশক আম্বার আতর", sample: true },
  { id: "r2", name: "নুসরাত জাহান", district: "চট্টগ্রাম", rating: 5, text: "লিচু ফুলের মধুর স্বাদ একদম খাঁটি মনে হয়েছে। ডেলিভারিম্যানের সামনে খুলে দেখে নিয়েছি।", productSlug: "litchi-flower-honey", productName: "লিচু ফুলের মধু", sample: true },
  { id: "r3", name: "মাহমুদুল হাসান", district: "সিলেট", rating: 4, text: "ছাতাটা বেশ মজবুত, বাতাসেও উল্টে যায় না। দাম অনুযায়ী ভালো।", productSlug: "windproof-large-umbrella", productName: "উইন্ডপ্রুফ বড় ছাতা", sample: true },
  { id: "r4", name: "সাদিয়া ইসলাম", district: "রাজশাহী", rating: 5, text: "মিনি ফ্যানটা এক চার্জে অনেকক্ষণ চলে। অফিসে নিয়ে যেতে খুব সুবিধা।", productSlug: "rechargeable-handheld-mini-fan", productName: "রিচার্জেবল হ্যান্ডহেল্ড মিনি ফ্যান", sample: true },
  { id: "r5", name: "রাকিব হোসেন", district: "খুলনা", rating: 5, text: "ফোনে অর্ডার কনফার্ম করে সময়মতো পাঠিয়েছে। ক্যাশ অন ডেলিভারি থাকায় নিশ্চিন্তে নিয়েছি।", productSlug: "sundarban-khalisha-honey", productName: "সুন্দরবনের খলিশা ফুলের মধু", sample: true },
  { id: "r6", name: "ফারহানা আক্তার", district: "কুমিল্লা", rating: 4, text: "চন্দন আতরের ঘ্রাণটা হালকা আর মিষ্টি। আবার অর্ডার করব।", productSlug: "sandal-attar", productName: "চন্দন আতর", sample: true },
];
