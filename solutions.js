(() => {
  const el = (s) => document.querySelector(s),
    all = (s) => document.querySelectorAll(s),
    tr = document.documentElement.lang === "tr",
    modal = el("#example");
  for (const b of all("[data-category]"))
    b.onclick = () => {
      for (const c of all("[data-category]"))
        c.setAttribute("aria-pressed", String(b === c));
      for (const p of all(".product"))
        p.hidden = !(
          b.dataset.category === "-1" || p.dataset.group === b.dataset.category
        );
    };
  el("#dismiss").onclick = () => modal.close();
  for (const b of all("[data-detail]"))
    b.onclick = () => {
      el("#detail").replaceChildren(
        el("#pilot-" + b.dataset.detail + " template").content.cloneNode(true),
      );
      el("[data-request]").onclick = (ev) => {
        el("#product").value = ev.currentTarget.dataset.request;
        el("#draft").hidden = true;
        modal.close();
        el("#need").focus();
        el("#request").scrollIntoView();
      };
      const slides = all("#detail [data-slide]");
      for (const step of slides)
        step.onclick = () => {
          const img = el("#detail img");
          for (const s of slides)
            s.setAttribute("aria-pressed", String(s === step));
          img.src = "/showcase/" + step.dataset.slide + ".png";
          img.closest("a").href = img.src;
          img.alt = "ExcelPilot · " + step.textContent;
          el("#caption").textContent = step.dataset.caption;
        };
      modal.showModal();
      modal.scrollTop = 0;
    };
  if (new URLSearchParams(location.search).get("product") === "excel")
    el("#product").value = "ExcelPilot";
  el("#brief").oninput = () => (el("#draft").hidden = true);
  el("#brief").onsubmit = (ev) => {
    ev.preventDefault();
    const name = el("#product").value,
      need = el("#need").value.trim();
    if (!need) return;
    el("#draft textarea").value = tr
      ? "Merhaba Mehmet, " +
        name +
        " için bir demo rica ediyorum. İlgilendiğimiz süreç “" +
        need +
        "”. Uygun bir zaman belirleyebilir miyiz?"
      : "Hi Mehmet, could we schedule a demo of " +
        name +
        "? Our team is interested in “" +
        need +
        "”.";
    el("#draft").hidden = false;
    el("#copyBrief").textContent = tr ? "Kopyala" : "Copy";
  };
  el("#copyBrief").onclick = async (ev) => {
    const btn = ev.currentTarget,
      area = el("#draft textarea");
    area.select();
    try {
      await navigator.clipboard.writeText(area.value);
      btn.textContent = tr ? "Kopyalandı" : "Copied";
    } catch {
      btn.textContent = tr ? "Seçili metni kopyalayın" : "Copy selected text";
    }
  };
})();
