# Set.A.Plan Design Studio

เว็บไซต์ portfolio ของสตูดิโอ สร้างด้วย Next.js, Tailwind CSS, GSAP และ Lenis

```bash
npm install
npm run dev
```

## ฉากหน้าแรก (`src/components/plan-scene`)

- `house.ts` ข้อมูลแปลนหน่วยเมตร แก้ไฟล์นี้เมื่อได้แปลนจริง
- `draw.ts` วาดโมเดลลง canvas: แปลน → ไอโซเมตริก → รูปด้าน
- `PlanScene.tsx` จังหวะ animation และข้อความ
- `FinalImage.tsx` ภาพเรนเดอร์ท้ายฉาก (`src/assets/house-dusk.jpg`) รอเปลี่ยนเป็นภาพถ่ายจริง

## ภาษา

หน้าเว็บอยู่ใต้ `/th` และ `/en` ส่วน `/` พาไป `/th` ข้อความทั้งหมดอยู่ใน `src/dictionaries.ts`

## ผลงาน

ข้อมูลอยู่ใน `src/projects.ts` ภาพอยู่ใน `src/assets/projects/<slug>` ตอนต่อระบบหลังบ้านให้แก้แค่ `getProjects` และ `getProject`
