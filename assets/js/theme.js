// Load in the head so the saved theme is applied before the page is painted.
let toggleThemeSetting = () => {
  const themeSetting = determineThemeSetting();
  if (themeSetting === "system") {
    setThemeSetting("light");
  } else if (themeSetting === "light") {
    setThemeSetting("dark");
  } else {
    setThemeSetting("system");
  }
};

let setThemeSetting = (themeSetting) => {
  localStorage.setItem("theme", themeSetting);
  document.documentElement.setAttribute("data-theme-setting", themeSetting);
  applyTheme();
};

let updateThemeLabel = () => {
  const toggle = document.getElementById("light-toggle");
  if (toggle) {
    const label = `Change theme (currently ${determineThemeSetting()})`;
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
  }
};

let applyTheme = () => {
  const theme = determineComputedTheme();
  updateThemeLabel();
  // The initial preference is applied in the head, before the first paint.
  if (document.documentElement.hasAttribute("data-theme")) transTheme();
  document.documentElement.setAttribute("data-theme", theme);
  setHighlight(theme);
  setSearchTheme(theme);

  for (const table of document.getElementsByTagName("table")) {
    table.classList.toggle("table-dark", theme === "dark");
  }

  if (typeof medium_zoom !== "undefined") {
    medium_zoom.update({
      background: getComputedStyle(document.documentElement).getPropertyValue("--global-bg-color") + "ee",
    });
  }
};

let setHighlight = (theme) => {
  document.getElementById("highlight_theme_light").media = theme === "dark" ? "none" : "";
  document.getElementById("highlight_theme_dark").media = theme === "dark" ? "" : "none";
};

let setSearchTheme = (theme) => {
  const ninjaKeys = document.querySelector("ninja-keys");
  if (ninjaKeys) {
    ninjaKeys.classList.toggle("dark", theme === "dark");
  }
};

let themeTransitionTimer;
let transTheme = () => {
  clearTimeout(themeTransitionTimer);
  document.documentElement.classList.add("transition");
  themeTransitionTimer = window.setTimeout(() => {
    document.documentElement.classList.remove("transition");
  }, 360);
};

let determineThemeSetting = () => {
  const themeSetting = localStorage.getItem("theme");
  return ["dark", "light", "system"].includes(themeSetting) ? themeSetting : "system";
};

let determineComputedTheme = () => {
  const themeSetting = determineThemeSetting();
  if (themeSetting === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return themeSetting;
};

let initTheme = () => {
  setThemeSetting(determineThemeSetting());

  document.addEventListener("DOMContentLoaded", () => {
    updateThemeLabel();
    document.getElementById("light-toggle").addEventListener("click", toggleThemeSetting);
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
};
