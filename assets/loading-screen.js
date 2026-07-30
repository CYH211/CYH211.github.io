(() => {
  const loader = document.getElementById("site-loader");
  const bar = document.querySelector("[data-loader-bar]");
  const percent = document.querySelector("[data-loader-percent]");
  const status = document.querySelector("[data-loader-status]");
  const progressbar = document.querySelector("[data-loader-progress]");

  if (!loader || !bar || !percent || !status || !progressbar) {
    document.body.classList.remove("is-loading");
    return;
  }

  const startedAt = performance.now();
  const minimumDuration = 1100;
  const maximumDuration = 14000;
  let completedTasks = 0;
  let displayedProgress = 0;
  let contentReady = false;
  let finished = false;

  const whenDomReady = new Promise((resolve) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", resolve, { once: true });
    } else {
      resolve();
    }
  });

  const whenWindowLoaded = new Promise((resolve) => {
    if (document.readyState === "complete") {
      resolve();
    } else {
      window.addEventListener("load", resolve, { once: true });
    }
  });

  const waitForImages = async () => {
    await whenDomReady;
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

    await Promise.all(
      Array.from(document.images).map((image) => {
        if (image.complete) return Promise.resolve();

        return new Promise((resolve) => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", resolve, { once: true });
        });
      })
    );
  };

  const waitForFonts = async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  };

  const waitForHeroVideo = async () => {
    await whenDomReady;

    const video = document.querySelector(".hero-video");
    if (!video || video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) return;

    await new Promise((resolve) => {
      const done = () => resolve();
      video.addEventListener("canplay", done, { once: true });
      video.addEventListener("error", done, { once: true });
      window.setTimeout(done, 9000);
    });
  };

  const tasks = [
    whenWindowLoaded,
    waitForImages(),
    waitForFonts(),
    waitForHeroVideo(),
  ].map((task) =>
    Promise.resolve(task).finally(() => {
      completedTasks += 1;
    })
  );

  const timeout = new Promise((resolve) =>
    window.setTimeout(resolve, maximumDuration)
  );

  Promise.race([Promise.all(tasks), timeout]).then(() => {
    const elapsed = performance.now() - startedAt;
    window.setTimeout(
      () => {
        contentReady = true;
      },
      Math.max(0, minimumDuration - elapsed)
    );
  });

  const setStatus = (value) => {
    if (contentReady) {
      status.textContent = "准备完成";
    } else if (value < 35) {
      status.textContent = "正在加载视觉资源";
    } else if (value < 72) {
      status.textContent = "正在准备作品内容";
    } else {
      status.textContent = "正在渲染交互体验";
    }
  };

  const complete = () => {
    if (finished) return;
    finished = true;
    displayedProgress = 100;
    bar.style.width = "100%";
    percent.textContent = "100%";
    progressbar.setAttribute("aria-valuenow", "100");
    setStatus(100);

    window.setTimeout(() => {
      loader.classList.add("is-complete");
      document.body.classList.remove("is-loading");
    }, 160);

    window.setTimeout(() => {
      loader.hidden = true;
    }, 900);
  };

  const update = (now) => {
    if (finished) return;

    const elapsed = now - startedAt;
    const taskProgress = (completedTasks / tasks.length) * 68;
    const timeProgress = Math.min(18, (elapsed / maximumDuration) * 18);
    const target = contentReady ? 100 : Math.min(92, 8 + taskProgress + timeProgress);
    const speed = contentReady ? 0.16 : 0.055;

    displayedProgress += (target - displayedProgress) * speed;

    if (!contentReady && displayedProgress < 7) {
      displayedProgress = Math.min(7, displayedProgress + 0.22);
    }

    const rounded = Math.min(100, Math.round(displayedProgress));
    bar.style.width = `${displayedProgress.toFixed(2)}%`;
    percent.textContent = `${rounded}%`;
    progressbar.setAttribute("aria-valuenow", String(rounded));
    setStatus(displayedProgress);

    if (contentReady && displayedProgress >= 99.4) {
      complete();
      return;
    }

    requestAnimationFrame(update);
  };

  requestAnimationFrame(update);
})();
