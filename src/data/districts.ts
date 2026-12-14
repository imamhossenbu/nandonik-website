/** All 64 districts of Bangladesh, Bangla names, grouped by division. */
export const DISTRICTS: string[] = [
  // ঢাকা বিভাগ
  "ঢাকা", "গাজীপুর", "নারায়ণগঞ্জ", "নরসিংদী", "মানিকগঞ্জ", "মুন্সীগঞ্জ", "টাঙ্গাইল",
  "কিশোরগঞ্জ", "ফরিদপুর", "গোপালগঞ্জ", "মাদারীপুর", "রাজবাড়ী", "শরীয়তপুর",
  // চট্টগ্রাম বিভাগ
  "চট্টগ্রাম", "কক্সবাজার", "কুমিল্লা", "ফেনী", "নোয়াখালী", "লক্ষ্মীপুর", "চাঁদপুর",
  "ব্রাহ্মণবাড়িয়া", "খাগড়াছড়ি", "রাঙ্গামাটি", "বান্দরবান",
  // রাজশাহী বিভাগ
  "রাজশাহী", "নাটোর", "নওগাঁ", "চাঁপাইনবাবগঞ্জ", "পাবনা", "সিরাজগঞ্জ", "বগুড়া", "জয়পুরহাট",
  // খুলনা বিভাগ
  "খুলনা", "যশোর", "সাতক্ষীরা", "বাগেরহাট", "নড়াইল", "মাগুরা", "ঝিনাইদহ", "কুষ্টিয়া",
  "চুয়াডাঙ্গা", "মেহেরপুর",
  // বরিশাল বিভাগ
  "বরিশাল", "পটুয়াখালী", "ভোলা", "পিরোজপুর", "ঝালকাঠি", "বরগুনা",
  // সিলেট বিভাগ
  "সিলেট", "মৌলভীবাজার", "হবিগঞ্জ", "সুনামগঞ্জ",
  // রংপুর বিভাগ
  "রংপুর", "দিনাজপুর", "ঠাকুরগাঁও", "পঞ্চগড়", "নীলফামারী", "লালমনিরহাট", "কুড়িগ্রাম", "গাইবান্ধা",
  // ময়মনসিংহ বিভাগ
  "ময়মনসিংহ", "জামালপুর", "শেরপুর", "নেত্রকোণা",
];

/** English names so customers can search "dhaka", "ctg" etc. Same order as DISTRICTS. */
const EN = [
  "dhaka", "gazipur", "narayanganj", "narsingdi", "manikganj", "munshiganj", "tangail",
  "kishoreganj", "faridpur", "gopalganj", "madaripur", "rajbari", "shariatpur",
  "chittagong chattogram ctg", "coxs bazar cox's bazar", "comilla cumilla", "feni", "noakhali", "lakshmipur", "chandpur",
  "brahmanbaria", "khagrachari", "rangamati", "bandarban",
  "rajshahi", "natore", "naogaon", "chapainawabganj", "pabna", "sirajganj", "bogura bogra", "joypurhat",
  "khulna", "jessore jashore", "satkhira", "bagerhat", "narail", "magura", "jhenaidah", "kushtia",
  "chuadanga", "meherpur",
  "barisal barishal", "patuakhali", "bhola", "pirojpur", "jhalokati", "barguna",
  "sylhet", "moulvibazar", "habiganj", "sunamganj",
  "rangpur", "dinajpur", "thakurgaon", "panchagarh", "nilphamari", "lalmonirhat", "kurigram", "gaibandha",
  "mymensingh", "jamalpur", "sherpur", "netrokona",
];

export const DISTRICT_EN: Record<string, string> = Object.fromEntries(DISTRICTS.map((d, i) => [d, EN[i] ?? ""]));
