(() => {
  const NativeIntersectionObserver = window.IntersectionObserver;

  if (!NativeIntersectionObserver) return;

  window.IntersectionObserver = class extends NativeIntersectionObserver {
    constructor(callback, options) {
      super((entries, observer) => {
        const stableEntries = entries.map((entry) => {
          if (
            entry.target instanceof Element &&
            entry.target.matches(".circular-gallery") &&
            !entry.isIntersecting
          ) {
            return new Proxy(entry, {
              get(target, property) {
                if (property === "isIntersecting") return true;
                return Reflect.get(target, property, target);
              },
            });
          }

          return entry;
        });

        callback(stableEntries, observer);
      }, options);
    }
  };
})();
