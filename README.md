# 🚛 SDMS – Smart Dispenser Management System

SDMS เป็นระบบ **Dashboard และ Management สำหรับการจัดการน้ำมันเชื้อเพลิง**  
พัฒนาด้วย **React** โดยใช้ **CoreUI React Pro Admin Template** เป็นโครงหลัก และมีการปรับปรุงโครงสร้างเพิ่มเติมสำหรับระบบจัดการน้ำมันแบบครบวงจร

ระบบถูกออกแบบมาเพื่อใช้สำหรับ

- 📊 แสดงสถานะระบบน้ำมันแบบ Dashboard
- ⛽ จัดการ Tank / Dispenser / Fuel
- 🚚 จัดการ Fuel Loading
- 📑 รายงาน Fuel Consumption
- 🧾 ระบบ Job Assignment สำหรับรถ
- 👤 การจัดการ User และ Permission
- 📁 Export Excel และ Report ต่าง ๆ

---

# 📂 โครงสร้างโปรเจค

โปรเจคนี้ใช้ **CoreUI React Pro Template** เป็นฐาน  
ดังนั้นโครงสร้างบางส่วนของ CoreUI จะยังคงอยู่ และสามารถนำ component ของ CoreUI มาใช้ต่อได้ทันที

```
SDMS
│
├── public
│   ├── locales/              # ไฟล์ภาษา
│   ├── files/                # เก็บไฟล์ User Manual
│   ├── favicon.ico
│   └── manifest.json
│
├── src
│
│   ├── assets                # รูปภาพ / icon
│
│   ├── components            # component ย่อย เช่น notification, modal, header
│   │   ├── AppContent.js
│   │   └── ...
│
│   ├── layouts               # layout หลักของระบบ
│   │   ├── DefaultLayout.js
│   │   └── a.json            # ตัวอย่างข้อมูลจาก backend
│
│   ├── scss
│   │   └── fontsGoogleapisRoboto.scss
│
│   ├── utils
│   │   ├── axiosInstance.js  # จัดการ token และการเรียก API
│   │   └── exportExcel.js    # ฟังก์ชัน export Excel
│
│   ├── views                 # หน้าหลักทั้งหมดของระบบ
│
│   │   ├── dashboard
│   │
│   │   ├── custom-agstctl
│   │   ├── custom-branch
│   │   ├── custom-consumption
│   │   ├── custom-department
│   │   ├── custom-dispenser
│   │   ├── custom-employee
│   │   ├── custom-fuellevel
│   │   ├── custom-fuelloading
│   │   ├── custom-fuelname
│   │   ├── custom-fuelreport
│   │   ├── custom-fueltype
│   │   ├── custom-jobassignment
│   │   ├── custom-level
│   │   ├── custom-manual
│   │   ├── custom-nozzle
│   │   ├── custom-price
│   │   ├── custom-profile
│   │   ├── custom-realtime
│   │   ├── custom-route
│   │   ├── custom-setting
│   │   ├── custom-stockadjustment
│   │   ├── custom-stockreport
│   │   ├── custom-supplier
│   │   ├── custom-tank
│   │   ├── custom-truck
│   │   ├── custom-trucktail
│   │   ├── custom-trucktype
│   │   └── custom-user
│
│   ├── _nav.js               # เมนู sidebar และ icon
│   ├── routes.js             # กำหนด path ของแต่ละหน้า
│
│   ├── App.js
│   └── index.js
│
└── package.json
```

---

# 🧩 โครงสร้างของแต่ละหน้า (Custom Page)

หน้าที่พัฒนาขึ้นใหม่จะอยู่ใน

```
src/views/custom-ชื่อหน้า
```

ตัวอย่าง

```
custom-trucktype
custom-branch
custom-tank
custom-user
```

โครงสร้างภายในของแต่ละหน้า

```
custom-example
│
├── SmartTable.js
├── SmartTableSelectableExample.js
└── _data.js
```

### 📄 SmartTable.js

ใช้สำหรับ

- แสดงข้อมูลหลัก
- เพิ่มข้อมูล
- เรียก API
- จัดการ state ของข้อมูล

---

### 📄 SmartTableSelectableExample.js

ใช้สำหรับ

- แสดงตารางข้อมูลทั้งหมด
- edit
- delete
- modal แก้ไขข้อมูล

---

### 📄 \_data.js

เป็น **Mock Data**

ใช้สำหรับทดสอบระบบในกรณี

- ยังไม่เชื่อมต่อ backend
- ต้องการทดสอบระบบแบบ offline

---

# ⚙️ โครงสร้างการทำงานหลัก

## 1️⃣ Routes

Path ของแต่ละหน้าจะถูกกำหนดที่

```
src/routes.js
```

---

## 2️⃣ Sidebar Navigation

เมนูฝั่งซ้ายของระบบอยู่ที่

```
src/_nav.js
```

กำหนด

- ชื่อเมนู
- icon
- path

---

## 3️⃣ Layout หลักของระบบ

อยู่ที่

```
src/layouts/DefaultLayout.js
```

ในไฟล์นี้มี logic สำคัญ เช่น

- Auto logout หากไม่มี interaction **10 นาที**

---

## 4️⃣ การเรียก API

ใช้

```
src/utils/axiosInstance.js
```

หน้าที่

- แนบ token
- ตรวจสอบ token
- redirect ไปหน้า login หาก token หมดอายุ

---

## 5️⃣ Export Excel

ฟังก์ชัน export excel อยู่ที่

```
src/utils/exportExcel.js
```

ใช้สำหรับ

- export report
- export table data

---

## 6️⃣ Branch Global State

การ fetch branch ที่ใช้ในหลายหน้าอยู่ที่

```
src/components/AppContent.js
```

เพื่อให้ทุกหน้าใช้ branch เดียวกัน

---

# 🌐 การเปลี่ยนภาษา

ไฟล์ภาษาอยู่ที่

```
public/locales
```

สามารถเพิ่มภาษาใหม่ หรือแก้ไขข้อความได้ที่นี่

---

# 📘 User Manual

User Manual ถูกเรียกจาก

```
AppSidebar
```

หากต้องการอัพเดท version

1. นำไฟล์ PDF ไปใส่ที่

```
public/files
```

2. เปลี่ยนชื่อไฟล์ใน

```
AppSidebar
```

---

# ▶️ การรันโปรเจค

เข้าไปที่ folder **frontend**

### ติดตั้ง dependencies

```bash
npm install
```

### รันโปรเจค

```bash
npm start
```

หรือ

```bash
npm run dev
```

โดยปกติจะใช้

```bash
npm start
```

---

# 🔄 Version และ Backup Code

เนื่องจากระบบ production อยู่บน **Cloud Docker**

และไม่สามารถเข้าถึง repository ของ backend ได้โดยตรง  
จึงใช้ workflow ดังนี้

1. Copy code จาก docker environment ที่เราทำการพัฒนาแล้ว
2. สร้าง **backup project**
3. Copy การแก้ไขโค้ดที่เราทำการเปลี่ยนแปลงบน Cloud Docker มาใส่ใน backup นี้
4. Push ขึ้น **GitHub**

ดังนั้น

**GitHub Repository จะเป็น backup version ของ frontend**

ใช้สำหรับ

- เก็บ version
- แก้ไข code
- update feature
