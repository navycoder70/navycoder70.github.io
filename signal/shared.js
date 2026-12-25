export const $ = (s) => document.querySelector(s),
  param = new URLSearchParams(location.search),
  tr = param.get("lang") !== "en",
  t = (en, tu) => (tr ? tu : en);
document.documentElement.lang = t("en", "tr");
$("#home").href =
  "https://navycoder70.github.io/?lang=" + t("en", "tr") + "#work";
$("#lang").href = "?lang=" + t("tr", "en") + location.hash;
$("#lang").textContent = t("TR", "EN");
export function layout(title, lead, left, right) {
  $("h1").textContent = title;
  $("#lead").textContent = lead;
  $("section").innerHTML =
    "<article>" + left + "</article><aside>" + right + "</aside>";
}
