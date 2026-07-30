(() => {
  const activateTimeline = () => {
    const line = document.querySelector(".career-line");

    if (!line || line.dataset.timelineReady === "true") return;
    line.dataset.timelineReady = "true";
    mutationObserver.disconnect();

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      line.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        line.classList.add("is-visible");
        observer.disconnect();
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -12% 0px",
      }
    );

    observer.observe(line);
  };

  const mutationObserver = new MutationObserver(activateTimeline);
  mutationObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", activateTimeline, {
      once: true,
    });
  } else {
    activateTimeline();
  }
})();
