(() => {
  const form = document.querySelector("#receipt-form");
  if (!form) return;
  const tr = document.documentElement.lang === "tr";
  const money = (cents) => (cents / 100).toLocaleString(tr ? "tr-TR" : "en-GB", {
    style: "currency", currency: "TRY"
  });
  const [milk, bread] = form.querySelectorAll("input");
  const submit = form.querySelector('[type="submit"]');
  const result = form.querySelector("output");
  const amount = document.querySelector("#receipt-month");
  const detail = document.querySelector("#receipt-detail");
  const initial = detail.textContent;
  const parse = (value) => {
    const m = /^(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(value.trim());
    return m ? Number(m[1]) * 100 + Number((m[2] || "").padEnd(2, "0")) : NaN;
  };
  function check() {
    const a = parse(milk.value), b = parse(bread.value);
    const diff = Math.abs(4750 - a - b);
    const valid = a === 3250 && b === 1500;
    submit.disabled = !valid;
    result.dataset.ready = String(valid);
    result.textContent = !a || !b
      ? (tr ? "Her iki tutarı da gir." : "Enter both prices.")
      : diff ? (tr ? "Fişle aradaki fark " : "Difference from receipt ") + money(diff)
      : valid ? (tr ? "Tutarlar eşleşti. Toplam 47,50 TL." : "Both prices match. Total TRY 47.50.")
      : (tr ? "Toplam doğru. Ürün fiyatlarını da kontrol et." : "The total matches. Check each price too.");
    return valid;
  }
  form.addEventListener("input",check);
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (milk.disabled || !check()) return;
    milk.disabled = bread.disabled = submit.disabled = true;
    amount.textContent = money(124950 + 4750);
    detail.textContent = tr ? "Elektrik 1.249,50 TL + Market 47,50 TL" : "Electricity TRY 1,249.50 + Groceries TRY 47.50";
    result.textContent = tr ? "Fiş eklendi. Aylık toplam 1.297 TL." : "Receipt added. Monthly total TRY 1,297.";
  });
  form.addEventListener("reset", () => {
    milk.disabled = bread.disabled = false;
    amount.textContent = money(124950);
    detail.textContent = initial;
    queueMicrotask(check);
  });
  form.hidden = false;
  check();
})();