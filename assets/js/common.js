// Each paper has its own set of mutually exclusive details.
document.querySelectorAll(".publications .links").forEach((links) => {
  const buttons = links.querySelectorAll("button[aria-controls]");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const expand = button.getAttribute("aria-expanded") === "false";
      buttons.forEach((item) => {
        const open = item === button && expand;
        item.setAttribute("aria-expanded", String(open));
        document.getElementById(item.getAttribute("aria-controls")).toggleAttribute("inert", !open);
      });
    });
  });
});

$(document).ready(function () {
  $("a").removeClass("waves-effect waves-light");

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
      offset: 100,
    });
  }

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
});
