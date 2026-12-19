// การคำนวณโปรตีนที่ควรกินต่อวัน (same formula as the original calc_page.html)

// IBW = BMI 22.9 × ส่วนสูง² (ขีดบนของช่วง BMI ปกติสำหรับชาวเอเชีย ตาม WHO 2004)
export const IBW_BMI = 22.9;
// Adjusted BW = IBW + 0.25 × (ABW − IBW)
export const ADJ_FACTOR = 0.25;

export const H_RANGE = [100, 250]; // cm
export const W_RANGE = [20, 400];  // kg

/** Validate inputs. Returns an error message (Thai) or null. */
export function validate(h, w) {
  if (!(h >= H_RANGE[0] && h <= H_RANGE[1])) return "ใส่ส่วนสูงเป็นเซนติเมตร ระหว่าง 100 ถึง 250";
  if (!(w >= W_RANGE[0] && w <= W_RANGE[1])) return "ใส่น้ำหนักเป็นกิโลกรัม ระหว่าง 20 ถึง 400";
  return null;
}

/**
 * h = height (cm), w = actual body weight (kg).
 * Returns { bmi, ibw, base, factor, basis, prot }.
 *   basis: "adj" (BMI ≥ 30), "ibw" (BMI 25–29.9), "abw" (BMI < 25)
 */
export function calcProtein(h, w) {
  const m = h / 100;
  const bmi = w / (m * m);
  const ibw = IBW_BMI * m * m;
  let base, factor, basis;
  if (bmi >= 30) {
    base = ibw + ADJ_FACTOR * (w - ibw);
    factor = 1.2;
    basis = "adj";
  } else if (bmi >= 25) {
    base = ibw;
    factor = 1.2;
    basis = "ibw";
  } else {
    base = w;
    factor = 1.0;
    basis = "abw";
  }
  return { bmi, ibw, base, factor, basis, prot: base * factor };
}
