---
title: โปรตีนที่ควรกินต่อวัน
toc: false
sidebar: false
pager: false
style: calc.css
---

```js
// ---- คำนวณ (logic lives in protein.js) ----
import {validate, calcProtein} from "./protein.js";

const f1 = (n) => n.toFixed(1);

// ปุ่มขยายตัวอักษร
// ปุ่มขนาดตัวอักษร: ▲ = ขยาย, ▼ = ลด (Thai labels kept for screen readers and the tooltip)
const SIZES = [100, 115, 130]; // font size steps in %
let sizeStep = 0;
const upBtn = html`<button class="size" type="button" aria-label="ขยายตัวอักษร" title="ขยายตัวอักษร">▲</button>`;
const downBtn = html`<button class="size" type="button" aria-label="ลดตัวอักษร" title="ลดตัวอักษร">▼</button>`;
function setSize(step) {
  sizeStep = Math.max(0, Math.min(SIZES.length - 1, step));
  document.documentElement.style.fontSize = SIZES[sizeStep] + "%";
  upBtn.disabled = sizeStep === SIZES.length - 1;
  downBtn.disabled = sizeStep === 0;
}
upBtn.onclick = () => setSize(sizeStep + 1);
downBtn.onclick = () => setSize(sizeStep - 1);
setSize(0);
const sizeBtn = html`<div class="sizes" role="group" aria-label="ขนาดตัวอักษร">${upBtn}${downBtn}</div>`;
```

<div class="top">
  <div>
    <h1>โปรตีนที่ควรกินต่อวัน</h1>
    <p class="lead">ใส่ส่วนสูงกับน้ำหนักตัวตอนนี้ แล้วกดปุ่ม “คำนวณ”</p>
  </div>
  ${sizeBtn}
</div>

```js
// ---- ฟอร์มกรอกข้อมูล: ค่าจะอัปเดตเมื่อกด "คำนวณ" หรือ Enter ----
const form = html`<form class="card" novalidate>
  <div class="field">
    <label for="h">ส่วนสูง</label>
    <div class="inwrap">
      <input id="h" name="h" type="number" inputmode="decimal" min="100" max="250" step="0.1" placeholder="เช่น 160">
      <span class="unit">เซนติเมตร</span>
    </div>
  </div>
  <div class="field">
    <label for="w">น้ำหนักตัวตอนนี้</label>
    <div class="inwrap">
      <input id="w" name="w" type="number" inputmode="decimal" min="20" max="400" step="0.1" placeholder="เช่น 85">
      <span class="unit">กิโลกรัม</span>
    </div>
  </div>
  <button class="go" type="submit">คำนวณ</button>
</form>`;
form.value = null;
// Only update on submit, not on every keystroke
for (const el of form.querySelectorAll("input")) el.oninput = (e) => e.stopPropagation();
form.onsubmit = (e) => {
  e.preventDefault();
  form.value = {h: parseFloat(form.elements.h.value), w: parseFloat(form.elements.w.value)};
  form.dispatchEvent(new Event("input"));
};
const input = view(form);
```

```js
// ---- ผลลัพธ์ ----
if (input) {
  const error = validate(input.h, input.w);
  if (error) {
    display(html`<div class="err" role="alert">${error}</div>`);
  } else {
    const r = calcProtein(input.h, input.w);
    const line = (k, v) => html`<div class="line"><dt>${k}</dt><dd>${v}</dd></div>`;
    const rows = [
      line("BMI", `${f1(r.bmi)} กก./ม.²`),
      line("น้ำหนักตัวตอนนี้ (ABW)", `${f1(input.w)} กก.`),
      ...(r.basis === "adj" ? [
        line("น้ำหนักที่เหมาะสม (IBW)", `${f1(r.ibw)} กก.`),
        line("น้ำหนักที่ปรับแล้ว (Adjusted BW)", `${f1(r.base)} กก.`),
        line("สูตรโปรตีน", "1.2 ก./กก. Adj BW/วัน")
      ] : r.basis === "ibw" ? [
        line("น้ำหนักที่เหมาะสม (IBW)", `${f1(r.ibw)} กก.`),
        line("สูตรโปรตีน", "1.2 ก./กก. IBW/วัน")
      ] : [
        line("น้ำหนักที่ใช้คำนวณ", `${f1(input.w)} กก.`),
        line("สูตรโปรตีน", "1.0 ก./กก. ABW/วัน")
      ])
    ];

    // กราฟ: โปรตีนต่อวันตามน้ำหนักตัว ที่ส่วนสูงเดียวกัน
    const curve = d3.range(40, 181, 0.5).map((w) => ({w, prot: calcProtein(input.h, w).prot}));
    const chart = Plot.plot({
      width: 520, height: 260, marginLeft: 50,
      style: {fontFamily: "inherit", fontSize: "13px", background: "transparent", color: "currentColor"},
      x: {label: "น้ำหนักตัว (กก.)", grid: true},
      y: {label: "โปรตีน (ก./วัน)", grid: true},
      marks: [
        Plot.line(curve, {x: "w", y: "prot", stroke: "var(--accent)", strokeWidth: 2}),
        Plot.dot([{w: input.w, prot: r.prot}], {x: "w", y: "prot", r: 6, fill: "var(--warn)"}),
        Plot.text([{w: input.w, prot: r.prot}], {x: "w", y: "prot", text: (d) => `${Math.round(d.prot)} ก.`, dy: -14, fill: "currentColor", fontWeight: 700})
      ]
    });

    display(html`<div class="out" aria-live="polite">
      <div class="hero">
        <p>ใน 1 วัน ควรกินโปรตีนประมาณ</p>
        <div class="big"><span>${Math.round(r.prot)}</span><small>กรัม</small></div>
        <p>ถ้ากิน 3 มื้อ กินมื้อละประมาณ ${Math.round(r.prot / 3)} กรัม</p>
      </div>

      <div class="food">
        <h2>โปรตีนมีในอาหารอะไรบ้าง</h2>
        <p>ไข่ เนื้อสัตว์ ปลา เต้าหู้ และนม</p>
        <p class="eq">ไข่ 1 ฟอง หรือเนื้อสัตว์สุก 2 ช้อนกินข้าว ได้โปรตีนประมาณ 7 กรัม</p>
        <p>ถ้ากินในมื้อหลักได้ไม่พอ ให้กินมื้อเล็กเสริมระหว่างวันได้</p>
        <a href="https://www.siphhospital.com/th/news/article/share/food-exchange-for-diabetes" target="_blank" rel="noopener">ดูตารางอาหารแลกเปลี่ยนเพิ่มเติม (รพ.ศิริราช ปิยมหาราชการุณย์)</a>
      </div>

      <div class="notice">
        <p style="margin:0">ตัวเลขนี้เป็นเพียงค่าประมาณ หากท่านมีโรคไตหรือมีโรคประจำตัวอื่นที่ต้องระวังการกินโปรตีน ควรปรึกษาแพทย์หรือนักกำหนดอาหารเพิ่มเติม</p>
      </div>

      <details>
        <summary>ดูวิธีคำนวณและเอกสารอ้างอิง (สำหรับบุคลากรทางการแพทย์)</summary>
        <dl>${rows}</dl>
        <div class="tech">
          <h3>โปรตีนต่อวันตามน้ำหนักตัว (ส่วนสูง ${f1(input.h)} ซม.)</h3>
          <div class="chart">${chart}</div>
          <h3>วิธีคำนวณ</h3>
          <p style="margin:0">IBW = 22.9 × ส่วนสูง² (เมตร) / Adjusted BW = IBW + 0.25 × (ABW − IBW) / BMI ≥ 30 ใช้โปรตีน 1.2 ก./กก. Adjusted BW/วัน / BMI 25–29.9 ใช้โปรตีน 1.2 ก./กก. IBW/วัน / BMI &lt; 25 ใช้โปรตีน 1.0 ก./กก. ABW/วัน</p>
          <h3>เอกสารอ้างอิง</h3>
          <ol>
            <li>WHO Expert Consultation. Appropriate body-mass index for Asian populations and its implications for policy and intervention strategies. Lancet. 2004;363(9403):157–163. doi:10.1016/S0140-6736(03)15268-3 (BMI 18.5–22.9 เป็นช่วงความเสี่ยงต่ำสำหรับชาวเอเชีย ใช้ขีดบน 22.9 เป็นค่า BMI อ้างอิงของ IBW)</li>
            <li>Singer P, et al. ESPEN guideline on clinical nutrition in the intensive care unit. Clin Nutr. 2019;38(1):48–79 และฉบับปรับปรุง Clin Nutr. 2023;42(9):1671–1689 (Adjusted BW = IBW + 0.25 × (ABW − IBW))</li>
            <li>Krenitsky J. Adjusted body weight, pro: evidence to support the use of adjusted body weight in calculating calorie requirements. Nutr Clin Pract. 2005;20(4):468–473. PMID 16207686</li>
            <li>American Diabetes Association Professional Practice Committee for Obesity. Pharmacologic Treatment of Obesity in Adults: Standards of Care in Overweight and Obesity. Diabetes, Obesity, and Cardiometabolic CARE. 2026;1(1):5–36. doi:10.2337/doci25-0008 (แนะนำให้ให้คำปรึกษาเรื่องโปรตีนที่เพียงพอและกิจกรรมเสริมสร้างกล้ามเนื้อในผู้ใช้ยาลดน้ำหนัก โดยไม่ได้ระบุตัวเลขกรัม/กก.)</li>
            <li>Belančić A, Skroče K, Gkrinia EMM, Marinović Glavić M, Kwok MK. Preventive Strategies to Reduce Sarcopenia Risk During GLP-1-Based Anti-Obesity Therapy. J Clin Med. 2026;15(15):5870. doi:10.3390/jcm15155870 (เสนอโปรตีน 1.2–1.6 ก./กก./วัน คำนวณจากน้ำหนักในอุดมคติหรือน้ำหนักที่ปรับแล้ว ระหว่างการรักษาด้วย GLP-1 RA)</li>
            <li>Kokura Y, Ueshima J, Saino Y, Maeda K. Enhanced protein intake on maintaining muscle mass, strength, and physical function in adults with overweight/obesity: A systematic review and meta-analysis. Clin Nutr ESPEN. 2024;63:417–426. doi:10.1016/j.clnesp.2024.06.030 (โปรตีนที่เพิ่มขึ้นช่วยลดการสูญเสียมวลกล้ามเนื้อขณะลดน้ำหนัก แต่ไม่ได้ช่วยด้านความแข็งแรงและสมรรถภาพทางกายอย่างมีนัยสำคัญ)</li>
            <li>โรงพยาบาลศิริราช ปิยมหาราชการุณย์. อาหารแลกเปลี่ยน สำหรับผู้เป็นเบาหวาน. https://www.siphhospital.com/th/news/article/share/food-exchange-for-diabetes (เนื้อสัตว์ 1 ส่วน = เนื้อสุก 30 กรัม หรือ 2 ช้อนกินข้าว ให้โปรตีน 7 กรัม ไข่ไก่ 1 ฟองจัดเป็น 1 ส่วน)</li>
          </ol>
          <p style="margin:8px 0 0">หมายเหตุ: ข้อ 2–3 ใช้อ้างอิงเฉพาะสูตร Adjusted BW (บริบทผู้ป่วยวิกฤต) ไม่ใช่ผู้ป่วยนอก ตัวเลข 1.2 ก./กก. เป็นขอบล่างของช่วงในข้อ 5 ซึ่งยังไม่ชัดเจนว่าควรอิงน้ำหนักแบบใด และหลักฐานส่วนใหญ่ไม่ได้มาจากการศึกษาเฉพาะ GLP-1 RA ส่วนสูตร IBW = BMI 22.9 × ส่วนสูง² เป็นการนำเกณฑ์ BMI ของชาวเอเชียมาใช้ ไม่ใช่สูตรที่แนวทางใดกำหนดไว้โดยตรง</p>
        </div>
      </details>
    </div>`);
  }
}
```

```js
// ---- จำนวนผู้เข้าชม (from GoatCounter; hidden if unavailable) ----
// Needs "Allow adding visitor counts on your website" enabled in GoatCounter settings.
const visits = await fetch("https://cteerara.goatcounter.com/counter/TOTAL.json")
  .then((r) => (r.ok ? r.json() : null))
  .catch(() => null);
if (visits) display(html`<p class="visits">ผู้เข้าชม ${visits.count} ครั้ง</p>`);
```
