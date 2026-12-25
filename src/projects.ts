import type { StaticImageData } from "next/image";
import type { Locale } from "@/dictionaries";
import aerialBack from "@/assets/projects/ah04/aerial-back.jpg";
import aerialFront from "@/assets/projects/ah04/aerial-front.jpg";
import back from "@/assets/projects/ah04/back.jpg";
import bathroom from "@/assets/projects/ah04/bathroom.jpg";
import ahBedroom from "@/assets/projects/ah04/bedroom.jpg";
import bedroomWardrobe from "@/assets/projects/ah04/bedroom-wardrobe.jpg";
import ahDining from "@/assets/projects/ah04/dining.jpg";
import elevationBack from "@/assets/projects/ah04/elevation-back.jpg";
import elevationFront from "@/assets/projects/ah04/elevation-front.jpg";
import frontCorner from "@/assets/projects/ah04/front-corner.jpg";
import ahKitchen from "@/assets/projects/ah04/kitchen.jpg";
import ahLiving from "@/assets/projects/ah04/living.jpg";
import plan from "@/assets/projects/ah04/plan.jpg";
import section from "@/assets/projects/ah04/section.jpg";
import street from "@/assets/projects/ah04/street.jpg";
import bedroomTv from "@/assets/projects/supalai-moda/bedroom-tv.jpg";
import bedroomView from "@/assets/projects/supalai-moda/bedroom-view.jpg";
import bedroom from "@/assets/projects/supalai-moda/bedroom.jpg";
import diningStairs from "@/assets/projects/supalai-moda/dining-stairs.jpg";
import dining from "@/assets/projects/supalai-moda/dining.jpg";
import dressing from "@/assets/projects/supalai-moda/dressing.jpg";
import kitchenWindow from "@/assets/projects/supalai-moda/kitchen-window.jpg";
import kitchen from "@/assets/projects/supalai-moda/kitchen.jpg";
import livingSofa from "@/assets/projects/supalai-moda/living-sofa.jpg";
import livingTv from "@/assets/projects/supalai-moda/living-tv.jpg";
import living from "@/assets/projects/supalai-moda/living.jpg";
import wardrobe from "@/assets/projects/supalai-moda/wardrobe.jpg";

type Text = Record<Locale, string>;
export type Picture = { src: StaticImageData; alt: Text };

export type Project = {
  slug: string;
  title: string;
  /** YYYY-MM */
  date: string;
  type: Text;
  imagery: Text;
  description: Text;
  /** Optional until known; the page leaves out what is missing. */
  location?: Text;
  areaSqm?: number;
  cover: Picture;
  /** Each inner list is one row; pictures in a row share a height. */
  rows: Picture[][];
};

const pic = (src: StaticImageData, th: string, en: string): Picture => ({ src, alt: { th, en } });

const projects: Project[] = [
  {
    slug: "ah04",
    title: "AH04 House",
    date: "2026-04",
    type: { th: "ออกแบบสถาปัตยกรรมและภายใน", en: "Architecture and interior design" },
    imagery: { th: "ภาพเรนเดอร์", en: "Renderings" },
    description: {
      th: "บ้านชั้นเดียวผนังเรียบสีเทาอ่อน หลังคาลาดซ่อนอยู่หลังแนวผนัง ภายในใช้โทนครีมกับไม้และแสงซ่อนตามขอบฝ้า",
      en: "A single-storey house with plain light grey walls that hide the sloping roof. Inside, cream tones, wood and light concealed along the ceiling edge.",
    },
    cover: pic(frontCorner, "มุมหน้าบ้านผนังเทาอ่อน ประตูไม้ใต้ชายคาบางและที่จอดรถสองคัน", "Front corner with light grey walls, a wooden door under a thin canopy and parking for two cars"),
    rows: [
      [pic(street, "หน้าบ้านมองจากถนน", "The house seen from the street")],
      [
        pic(aerialFront, "มุมสูงด้านหน้า เห็นหลังคาลาดและที่จอดรถ", "Aerial view of the front with the sloping roof and carport"),
        pic(aerialBack, "มุมสูงด้านหลัง เห็นสนามหญ้ารอบบ้าน", "Aerial view of the back with lawn around the house"),
      ],
      [
        pic(back, "หลังบ้านกับชายคาและมุมนั่งเล่นบนสนาม", "Back of the house with its eaves and a seating spot on the lawn"),
        pic(plan, "ผังบ้านสามมิติเปิดหลังคา", "Three-dimensional plan with the roof removed"),
      ],
      [
        pic(elevationFront, "รูปด้านหน้า", "Front elevation"),
        pic(elevationBack, "รูปด้านหลัง", "Back elevation"),
      ],
      [pic(section, "รูปตัดผ่านห้องนั่งเล่นและโถงทางเข้า", "Section through the living room and entrance hall")],
      [
        pic(ahLiving, "ห้องนั่งเล่นและโต๊ะอาหารในพื้นที่เดียวกัน", "Living and dining in one open room"),
        pic(ahDining, "โต๊ะอาหารไม้ริมหน้าต่าง", "Wooden dining table by the window"),
      ],
      [
        pic(ahKitchen, "ครัวรูปตัวแอลตู้สีครีม", "L-shaped kitchen with cream cabinets"),
        pic(bathroom, "ห้องน้ำกับอ่างอาบน้ำลอยตัวและเคาน์เตอร์ไม้", "Bathroom with a freestanding tub and a wooden vanity"),
      ],
      [
        pic(ahBedroom, "ห้องนอนโทนครีมกับประตูไม้", "Cream bedroom with wooden doors"),
        pic(bedroomWardrobe, "ตู้เสื้อผ้าสูงถึงฝ้า โต๊ะเครื่องแป้ง และเก้าอี้พักผ่อน", "Full-height wardrobe, vanity and an armchair"),
      ],
    ],
  },
  {
    slug: "supalai-moda",
    title: "Supalai Moda",
    date: "2026-03",
    type: { th: "ออกแบบภายใน", en: "Interior design" },
    imagery: { th: "ภาพเรนเดอร์", en: "Renderings" },
    description: {
      th: "ภายในบ้านเดี่ยวสองชั้น โทนครีมและไม้เข้ม ตัดด้วยสีเขียวมะกอกที่โซฟาและผนังครัว",
      en: "Interior of a two-storey house in cream and dark wood, with olive green on the sofa and the kitchen wall.",
    },
    cover: pic(living, "ห้องนั่งเล่นโซฟาเขียวมะกอก มองทะลุไปถึงโต๊ะอาหาร", "Living room with an olive green sofa, looking through to the dining table"),
    rows: [
      [pic(livingTv, "ผนังทีวีสีครีมกับชั้นโชว์สองข้าง และบันไดไม้ทางซ้าย", "Cream TV wall with display niches on both sides and a wooden stair to the left")],
      [
        pic(livingSofa, "โซฟาเขียวมะกอกใต้หน้าต่างยาว มองเห็นสวน", "Olive green sofa under a long window facing the garden"),
        pic(dining, "โต๊ะอาหารใต้โคมไฟสองหัวสีเหลืองอ่อน", "Dining table under a two-arm lamp with pale yellow shades"),
      ],
      [
        pic(kitchen, "ครัวตู้ไม้เข้มกับผนังกันเปื้อนสีเขียวมะกอก", "Kitchen with dark wood cabinets and an olive green splashback"),
        pic(kitchenWindow, "ครัวฝั่งอ่างล้างจานใต้หน้าต่างและตู้เย็นบิวท์อิน", "Kitchen sink under the window beside the fridge"),
        pic(diningStairs, "โต๊ะอาหารทรงมนหน้าบันไดไม้", "Rounded dining table in front of the wooden stair"),
      ],
      [pic(bedroomTv, "ผนังทีวีห้องนอนข้างระเบียง", "Bedroom TV wall beside the balcony")],
      [
        pic(bedroom, "เตียงกลางห้องนอนกับหัวเตียงบุแผงสีครีม", "Bed against cream wall panels"),
        pic(bedroomView, "ห้องนอนมองออกไปที่ระเบียง", "Bedroom looking out to the balcony"),
      ],
      [
        pic(dressing, "ห้องแต่งตัวกับโต๊ะเครื่องแป้งใต้หน้าต่าง", "Dressing room with a vanity under the window"),
        pic(wardrobe, "ตู้เสื้อผ้าบานเรียบสูงถึงฝ้าและกระจกเต็มตัว", "Full-height plain wardrobe and a tall mirror"),
      ],
    ],
  },
];

/** Newest first. These two functions are the only access point, so a CMS can replace the list above. */
export async function getProjects(): Promise<Project[]> {
  return projects.toSorted((a, b) => b.date.localeCompare(a.date));
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return projects.find((p) => p.slug === slug);
}

export function dateParts(date: string, lang: Locale): { month: string; year: string } {
  const [year, month] = date.split("-").map(Number);
  const name = new Intl.DateTimeFormat(lang, { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1)),
  );
  return { month: name, year: String(year) };
}

export function formatDate(date: string, lang: Locale): string {
  const { month, year } = dateParts(date, lang);
  return `${month} ${year}`;
}
