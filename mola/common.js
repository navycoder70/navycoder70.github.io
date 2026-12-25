export const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  tr = new URLSearchParams(location.search).get("lang") !== "en",
  t = (a, b) => (tr ? b : a);
document.documentElement.lang = t("en", "tr");
if (
  localStorage[location.pathname + "theme"] === "dark" ||
  (!localStorage[location.pathname + "theme"] &&
    /Yankı|Pulse|MotionLab/.test(document.title))
)
  document.documentElement.dataset.dark = "";
$("#theme").onclick = () => {
  document.documentElement.toggleAttribute("data-dark");
  localStorage[location.pathname + "theme"] =
    document.documentElement.hasAttribute("data-dark") ? "dark" : "light";
};
$("#lang").textContent = t("TR", "EN");
$("#lang").onclick = () => {
  const url = new URL(location);
  url.searchParams.set("lang", t("tr", "en"));
  location.href = url;
};
$("header a").href =
  "https://navycoder70.github.io/" + t("en", "tr") + "/#work";
all("[data-en]").forEach((x) => {
  if (!tr) x.textContent = x.dataset.en;
});
export function download(name, body) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(
    new Blob([body], { type: "text/plain;charset=utf-8" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
