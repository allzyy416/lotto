// 화면이 번쩍이지 않도록 그리기 전에 테마를 정합니다. 고른 적이 없으면 기기 설정을 따릅니다.
(() => {
  let theme = null;
  try {
    theme = localStorage.getItem("allzyy-theme");
  } catch {}
  if (theme !== "light" && theme !== "dark") {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
})();
