(() => {
  const email = "chen2014612054@126.com";

  const updateEmail = () => {
    document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
      const mailto = `mailto:${email}`;

      if (link.getAttribute("href") !== mailto) {
        link.setAttribute("href", mailto);
      }

      link.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && node.nodeValue !== email) {
          node.nodeValue = email;
        }
      });
    });
  };

  const observer = new MutationObserver(updateEmail);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateEmail, { once: true });
  } else {
    updateEmail();
  }
})();
