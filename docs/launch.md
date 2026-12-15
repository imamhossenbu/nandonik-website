# সাইট চালু করার ধাপ

ক্রম মেনে করুন। 1 আর 2 নম্বর না করে সাইট সবার জন্য খুলবেন না।

## 1. গোপন key বদলান

এই তিনটি চ্যাটে লেখা হয়েছিল, তাই নতুন করে নিতে হবে:

- **Supabase secret key:** Project Settings → API Keys → নতুন secret key বানান, পুরনোটি মুছুন।
- **Database password:** Project Settings → Database → Reset database password।
- **Gmail app password:** Google Account → Security → App passwords → পুরনোটি মুছে নতুন একটি বানান।

নতুন মানগুলো `.env.local`-এ বসান। এগুলো কখনো চ্যাট, ইমেইল বা GitHub-এ দেবেন না।

## 2. Supabase-এ কোড 6 সংখ্যার করুন

Authentication → Sign In / Providers → Email → **Email OTP length** = `6`। এখন 8 সংখ্যার কোড যায়।

## 3. হোস্টিং

- Next.js server চালাতে পারে এমন হোস্ট লাগবে। GitHub Pages-এ এই সাইট চলবে না। Vercel-এর ফ্রি প্ল্যান ব্যবসার কাজে ব্যবহার করা যায় না, তাই পেইড প্ল্যান বা নিজের server নিন।
- `.env.example`-এর নামগুলো হোস্টে বসান। `SUPABASE_DB_PASSWORD` হোস্টে দরকার নেই।
- সাইটের ঠিকানা ঠিক হলে Supabase → Authentication → URL Configuration → Site URL-এ বসান।

## 4. নিজেকে admin বানান

সাইটে নিজের ইমেইল দিয়ে অ্যাকাউন্ট খুলুন, তারপর এই কম্পিউটার থেকে:

```bash
npm run make-admin -- আপনার@ইমেইল
```

এরপর `/admin`-এ ঢুকুন।

## 5. দোকানের তথ্য দিন

- **সেটিংস:** মোবাইল, WhatsApp, Facebook, ঠিকানা, ডেলিভারি চার্জ, আর নতুন অর্ডারের খবর কোন ইমেইলে যাবে।
- **পণ্য ও ইনভেন্টরি:** আসল ছবি, দাম আর স্টক। এখনকার পণ্যগুলো নমুনা।
- হোম পেজের রিভিউগুলোও নমুনা। আসল রিভিউ না পাওয়া পর্যন্ত এগুলো সরিয়ে রাখা ভালো।

## 6. শেষ পরীক্ষা

একটি আসল অর্ডার দিন, admin-এ দেখুন, ইমেইল এলো কিনা দেখুন, তারপর অর্ডারটি বাতিল করুন। স্টক নিজে থেকে ফিরে আসবে।

## 7. পুরনো ডেমো বন্ধ

নতুন সাইট চালু হলে GitHub Pages-এর ডেমো বন্ধ করুন: repository → Settings → Pages।
