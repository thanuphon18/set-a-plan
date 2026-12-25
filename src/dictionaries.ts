/** All interface text, by language. Server only: pass strings to client components as props. */
const th = {
  description: "ผลงานออกแบบของ Set.A.Plan Design Studio",
  home: "กลับหน้าแรก Set A Plan",
  otherLanguage: "English",
  projects: "ผลงาน",
  latestProjects: "ผลงานล่าสุด",
  allProjects: "ดูผลงานทั้งหมด",
  scope: "ขอบเขตงาน",
  date: "วันที่",
  location: "ที่ตั้ง",
  area: "พื้นที่",
  sqm: "ตร.ม.",
  imagery: "ภาพ",
  skip: "ข้ามแอนิเมชัน",
  skipShort: "ข้าม",
  planLabel: "แปลนบ้านชั้นเดียวล้อมคอร์ตต้นไม้ ขนาด 16 x 11 เมตร",
  intro: "บ้านทุกหลังเริ่มจากเส้นแรกบนกระดาษ",
  buildTitle: "ยกผนังขึ้นจากแปลน",
  buildText: "คอร์ตกลางบ้านให้แสงและลมเข้าถึงทุกห้อง",
  finalTitle: "จนมีคนเปิดไฟอยู่ข้างใน",
  finalNote: "ภาพจำลอง รอเปลี่ยนเป็นภาพผลงานจริง",
  finalAlt: "ภาพจำลองบ้านชั้นเดียวยามค่ำ ผนังหินทราเวอร์ทีน แสงไฟอุ่นจากห้องนั่งเล่นสะท้อนในสระน้ำ",
  latest: "ติดตามงานใหม่ของสตูดิโอ",
  follow: "ติดตามบน Facebook",
};

export type Dictionary = typeof th;

const en: Dictionary = {
  description: "Design work by Set.A.Plan Design Studio",
  home: "Set A Plan home",
  otherLanguage: "ไทย",
  projects: "Projects",
  latestProjects: "Latest projects",
  allProjects: "See all projects",
  scope: "Scope",
  date: "Date",
  location: "Location",
  area: "Area",
  sqm: "sq m",
  imagery: "Images",
  skip: "Skip animation",
  skipShort: "Skip",
  planLabel: "Plan of a single-storey house around a tree courtyard, 16 x 11 metres",
  intro: "Every house starts with the first line on paper",
  buildTitle: "The walls rise from the plan",
  buildText: "A central courtyard brings light and air to every room",
  finalTitle: "Until someone turns the lights on",
  finalNote: "Computer rendering, to be replaced with a photo of a built project",
  finalAlt: "Rendering of a single-storey travertine house at dusk, warm living room light reflected in a pool",
  latest: "Keep up with the studio's new work",
  follow: "Follow on Facebook",
};

const dictionaries = { th, en };

export type Locale = keyof typeof dictionaries;
export const locales = Object.keys(dictionaries) as Locale[];
export const hasLocale = (value: string): value is Locale => value in dictionaries;
export const getDictionary = (locale: Locale) => dictionaries[locale];

/** Canonical and per-language links for a page; path excludes the language. */
export const alternates = (locale: Locale, path = "") => ({
  canonical: `/${locale}${path}`,
  languages: Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
});
