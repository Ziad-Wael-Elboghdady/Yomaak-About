(() => {
  const header = document.querySelector("header");
  const btn = header.querySelector('button[aria-controls="services-menu"]');
  const mega = header.querySelector("#services-menu");
  const caret = header.querySelector(".hdr-caret");

  const setMega = (on) => {
    mega.classList.toggle("hdr-open", on);
    caret.classList.toggle("hdr-open", on);
    btn.setAttribute("aria-expanded", on);
    mega.setAttribute("aria-hidden", !on);
  };

  let timer;
  const open = () => {
    clearTimeout(timer);
    setMega(true);
  };
  const close = () => {
    timer = setTimeout(() => setMega(false), 120);
  };

  [btn, mega].forEach((el) => {
    el.addEventListener("mouseenter", open);
    el.addEventListener("mouseleave", close);
  });
  btn.addEventListener("click", () =>
    setMega(!mega.classList.contains("hdr-open")),
  );

  const burger = header.querySelector('button[aria-controls="mobile-menu"]');
  const sheet = header.querySelector("#mobile-menu");

  burger.addEventListener("click", () => {
    const on = !sheet.classList.contains("hdr-open");
    sheet.classList.toggle("hdr-open", on);
    burger.setAttribute("aria-expanded", on);
    sheet.setAttribute("aria-hidden", !on);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMega(false);
      sheet.classList.remove("hdr-open");
    }
  });
})();

(() => {
  const els = document.querySelectorAll("[data-reveal]");
  if (
    !("IntersectionObserver" in window) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    els.forEach((e) => e.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  els.forEach((e) => io.observe(e));
})();

(() => {
  const logo = document.querySelector(".v6-logo");
  if (!logo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = logo.closest(".v6-hero");

  hero.addEventListener("pointermove", (e) => {
    const r = logo.getBoundingClientRect();
    const x = Math.max(
      -1,
      Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)),
    );
    const y = Math.max(
      -1,
      Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)),
    );
    logo.classList.add("is-live");
    logo.style.setProperty("--x", x.toFixed(3));
    logo.style.setProperty("--y", y.toFixed(3));
  });

  hero.addEventListener("pointerleave", () => {
    logo.classList.remove("is-live");
    logo.style.setProperty("--x", 0);
    logo.style.setProperty("--y", 0);
  });
})();

(() => {
  const tl = document.querySelector(".v6-tl");
  if (!tl) return;
  const startCol = tl.querySelector(".v6-col--start");
  const endCol = tl.querySelector(".v6-col--end");
  const A = [...startCol.children];
  const B = [...endCol.children];

  function place() {
    B.forEach((li) => (li.style.marginTop = ""));
    endCol.style.paddingTop = "";
    endCol.style.rowGap = "";
    if (innerWidth < 768) return;

    const gap = parseFloat(getComputedStyle(startCol).rowGap) || 24;
    const tops = [];
    let y = 0;
    A.forEach((li) => {
      tops.push(y);
      y += li.offsetHeight + gap;
    });
    tops.push(y);

    endCol.style.paddingTop = "0px";
    endCol.style.rowGap = "0px";
    let bottom = -gap; // bottom edge of the previous end card
    B.forEach((li, i) => {
      const mid =
        i + 1 < A.length
          ? (tops[i] + tops[i + 1]) / 2 // halfway between two start cards
          : tops[i] + (tops[i] - (tops[i - 1] ?? 0)) / 2; // after the last one: keep the same step
      const top = Math.max(mid, bottom + gap);
      li.style.marginTop = top - (i ? bottom : 0) + "px";
      bottom = top + li.offsetHeight;
    });
  }

  new ResizeObserver(place).observe(startCol);
  addEventListener("load", place);
  place();
})();

(() => {
  const tl = document.querySelector(".v6-tl");
  if (!tl) return;
  const steps = [...tl.querySelectorAll(".v6-step")].sort(
    (a, b) => a.dataset.order - b.dataset.order,
  );
  let ticking = false;

  function update() {
    ticking = false;
    const box = tl.getBoundingClientRect();
    const dot =
      parseFloat(getComputedStyle(tl).getPropertyValue("--dot-top")) || 44;
    const ys = steps.map(
      (li) => li.getBoundingClientRect().top - box.top + dot + 7,
    );
    const first = ys[0];
    const last = Math.max(...ys);
    const track = Math.max(0, last - first);
    tl.style.setProperty("--track", track + "px");

    const line = innerHeight * 0.6 - box.top; // how far the reading line has travelled into the timeline
    const fill = track ? Math.min(1, Math.max(0, (line - first) / track)) : 0;
    tl.style.setProperty("--fill", fill.toFixed(4));
    steps.forEach((li, i) => li.classList.toggle("is-on", line >= ys[i] - 2));
  }

  const ask = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  new ResizeObserver(ask).observe(tl);
  update();
})();
