// The layout is fully readable before any observers run.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const backToTop = document.getElementById("back-to-top");

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      document.querySelector("#navbar .navbar-brand").focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "instant" : "smooth" });
    });

    if ("IntersectionObserver" in window) {
      const topObserver = new IntersectionObserver(([entry]) => backToTop.toggleAttribute("inert", entry.isIntersecting), {
        rootMargin: "220px 0px 0px",
      });
      topObserver.observe(document.querySelector("body > header"));
    } else {
      const updateButton = () => backToTop.toggleAttribute("inert", window.scrollY < 300);
      window.addEventListener("scroll", updateButton, { passive: true });
      updateButton();
    }
  }

  if (!("IntersectionObserver" in window)) return;

  // Only animate rows entering from below. Never replay when scrolling back up.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const row = entry.target;
        observer.unobserve(row);
        if (reduceMotion.matches || row.matches(":focus-within") || entry.boundingClientRect.top < 0) continue;
        row.classList.add("is-arriving");
      }
    },
    { rootMargin: "0px 0px 12px" }
  );

  const finish = (event) => {
    if (event.animationName === "arrive") event.target.classList.remove("is-arriving");
  };
  document.addEventListener("animationend", finish);
  document.addEventListener("animationcancel", finish);

  document.querySelectorAll(".news tr, ol.bibliography > li, .post-list > li").forEach((row) => {
    if (row.getBoundingClientRect().top >= window.innerHeight) observer.observe(row);
  });
})();
