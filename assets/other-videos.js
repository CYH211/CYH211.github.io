(() => {
  const platformNames = [
    ["bilibili.com", "哔哩哔哩"],
    ["b23.tv", "哔哩哔哩"],
    ["douyin.com", "抖音"],
    ["xiaohongshu.com", "小红书"],
    ["xhslink.com", "小红书"],
    ["weixin.qq.com", "微信视频号"],
    ["youtube.com", "YouTube"],
    ["youtu.be", "YouTube"],
  ];

  const getPlatform = (url, providedName) => {
    if (typeof providedName === "string" && providedName.trim()) {
      return providedName.trim();
    }

    const hostname = new URL(url).hostname.toLowerCase();
    const matched = platformNames.find(([domain]) => hostname.includes(domain));
    return matched?.[1] || "视频平台";
  };

  const normalizeVideo = (item) => {
    if (!item || typeof item !== "object") return null;

    try {
      const url = new URL(String(item.url || ""), window.location.href);
      if (!["http:", "https:"].includes(url.protocol)) return null;

      const title =
        typeof item.title === "string" && item.title.trim()
          ? item.title.trim()
          : "视频作品";

      return {
        title,
        platform: getPlatform(url.href, item.platform),
        url: url.href,
        cover:
          typeof item.cover === "string" && item.cover.trim()
            ? item.cover.trim()
            : "",
      };
    } catch {
      return null;
    }
  };

  const createVideoCard = (video) => {
    const link = document.createElement("a");
    link.className = "other-video-card";
    link.href = video.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute(
      "aria-label",
      `打开视频《${video.title}》（${video.platform}）`
    );

    const cover = document.createElement("figure");
    cover.className = "other-video-cover";

    const fallback = document.createElement("span");
    fallback.className = "other-video-cover-fallback";
    fallback.textContent = video.platform;
    cover.append(fallback);

    if (video.cover) {
      const image = document.createElement("img");
      image.src = video.cover;
      image.alt = `${video.title}视频封面`;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener(
        "error",
        () => {
          image.hidden = true;
        },
        { once: true }
      );
      cover.append(image);
    }

    const platform = document.createElement("span");
    platform.className = "other-video-platform";
    platform.textContent = video.platform;
    cover.append(platform);

    const arrow = document.createElement("span");
    arrow.className = "other-video-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    cover.append(arrow);

    const copy = document.createElement("div");
    copy.className = "other-video-copy";

    const title = document.createElement("h3");
    title.textContent = video.title;

    const action = document.createElement("span");
    action.textContent = "前往原平台观看";

    copy.append(title, action);
    link.append(cover, copy);
    return link;
  };

  const mountOtherVideos = () => {
    if (document.querySelector(".other-videos-section")) return;

    const projectsGrid = document.querySelector(
      "#projects .projects-grid"
    );
    if (!projectsGrid) return;

    const rawVideos = Array.isArray(window.OTHER_VIDEO_LINKS)
      ? window.OTHER_VIDEO_LINKS
      : [];
    const videos = rawVideos.map(normalizeVideo).filter(Boolean);

    const section = document.createElement("section");
    section.className = "other-videos-section";
    section.setAttribute("aria-labelledby", "other-videos-title");

    const heading = document.createElement("div");
    heading.className = "other-videos-heading";

    const headingCopy = document.createElement("div");

    const kicker = document.createElement("span");
    kicker.className = "other-videos-kicker";
    kicker.textContent = "MORE VIDEOS";

    const title = document.createElement("h3");
    title.id = "other-videos-title";
    title.textContent = "其它视频";

    const description = document.createElement("p");
    description.textContent = "点击卡片前往原平台观看";

    headingCopy.append(kicker, title);
    heading.append(headingCopy, description);
    section.append(heading);

    if (videos.length) {
      const grid = document.createElement("div");
      grid.className = "other-videos-grid";
      videos.forEach((video) => grid.append(createVideoCard(video)));
      section.append(grid);
    } else {
      const empty = document.createElement("div");
      empty.className = "other-videos-empty";

      const emptyTitle = document.createElement("strong");
      emptyTitle.textContent = "更多视频正在整理中";

      const emptyDescription = document.createElement("span");
      emptyDescription.textContent =
        "后续视频将在这里展示封面、标题和原平台链接。";

      empty.append(emptyTitle, emptyDescription);
      section.append(empty);
    }

    projectsGrid.insertAdjacentElement("afterend", section);
    observer.disconnect();
  };

  const observer = new MutationObserver(mountOtherVideos);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountOtherVideos, {
      once: true,
    });
  } else {
    mountOtherVideos();
  }
})();
