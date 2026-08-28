(function () {
  "use strict";

  var chaptersData = window.PHOTO_CHAPTERS || [];
  var container = document.getElementById("chapters");

  function evenSample(arr, count) {
    if (arr.length <= count) return arr.slice();
    var picked = [];
    var stride = arr.length / count;
    for (var i = 0; i < count; i++) {
      picked.push(arr[Math.floor(i * stride)]);
    }
    return picked;
  }

  function makeFigure(path) {
    var fig = document.createElement("figure");
    fig.className = "photo-block";
    var img = document.createElement("img");
    img.loading = "lazy";
    img.alt = "";
    img.src = encodeURI(path);
    img.dataset.full = path;
    fig.appendChild(img);
    return fig;
  }

  var allChapterFiles = {}; // id -> ordered full list, for lightbox nav

  chaptersData.forEach(function (chapter) {
    var groups = chapter.groups;
    var singleGroup = groups.length === 1;
    var perGroupCap = singleGroup ? 14 : Math.max(3, Math.ceil(14 / groups.length));

    var fullOrdered = [];
    groups.forEach(function (g) { fullOrdered = fullOrdered.concat(g.files); });
    allChapterFiles[chapter.id] = fullOrdered;

    var totalCount = fullOrdered.length;

    var section = document.createElement("section");
    section.className = "chapter";
    section.id = "chapter-" + chapter.id;

    var header = document.createElement("div");
    header.className = "chapter-header";
    var h2 = document.createElement("h2");
    h2.textContent = chapter.title;
    header.appendChild(h2);
    if (chapter.subtitle) {
      var sub = document.createElement("p");
      sub.className = "chapter-subtitle";
      sub.textContent = chapter.subtitle;
      header.appendChild(sub);
    }
    section.appendChild(header);

    var highlightGrid = document.createElement("div");
    highlightGrid.className = "photo-grid";

    var restByGroup = [];
    groups.forEach(function (g) {
      var highlights = evenSample(g.files, perGroupCap);
      var highlightSet = new Set(highlights);
      var rest = g.files.filter(function (f) { return !highlightSet.has(f); });
      if (rest.length) restByGroup.push({ label: g.label, files: rest });

      if (!singleGroup && g.label) {
        var label = document.createElement("div");
        label.className = "group-label";
        label.textContent = g.label;
        highlightGrid.appendChild(label);
      }
      highlights.forEach(function (path) {
        highlightGrid.appendChild(makeFigure(path));
      });
    });

    section.appendChild(highlightGrid);

    var restTotal = restByGroup.reduce(function (n, g) { return n + g.files.length; }, 0);

    if (restTotal > 0) {
      var btn = document.createElement("button");
      btn.className = "view-all-btn";
      btn.textContent = "View all " + totalCount + " photos →";

      var fullGrid = document.createElement("div");
      fullGrid.className = "full-grid photo-grid";
      fullGrid.hidden = true;
      fullGrid.id = "grid-" + chapter.id;

      restByGroup.forEach(function (g) {
        if (!singleGroup && g.label) {
          var label2 = document.createElement("div");
          label2.className = "group-label";
          label2.textContent = g.label;
          fullGrid.appendChild(label2);
        }
        g.files.forEach(function (path) {
          fullGrid.appendChild(makeFigure(path));
        });
      });

      btn.addEventListener("click", function () {
        var opening = fullGrid.hidden;
        fullGrid.hidden = !opening;
        btn.textContent = opening
          ? "Show fewer ↑"
          : "View all " + totalCount + " photos →";
        if (opening) observeNewFigures(fullGrid);
      });

      section.appendChild(btn);
      section.appendChild(fullGrid);
    }

    container.appendChild(section);
  });

  // ---------- Scroll reveal ----------

  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  function observeNewFigures(scope) {
    scope.querySelectorAll(".photo-block, .chapter-header").forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  observeNewFigures(document);

  // ---------- Lightbox ----------

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var closeBtn = document.getElementById("lightbox-close");
  var prevBtn = document.getElementById("lightbox-prev");
  var nextBtn = document.getElementById("lightbox-next");

  var currentList = [];
  var currentIndex = -1;

  function openLightbox(list, index) {
    currentList = list;
    currentIndex = index;
    lightboxImg.src = encodeURI(currentList[currentIndex]);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function step(delta) {
    if (!currentList.length) return;
    currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
    lightboxImg.src = encodeURI(currentList[currentIndex]);
  }

  container.addEventListener("click", function (e) {
    var img = e.target.closest(".photo-block img");
    if (!img) return;
    var section = e.target.closest(".chapter");
    var chapterId = section.id.replace("chapter-", "");
    var list = allChapterFiles[chapterId];
    var path = img.dataset.full;
    var index = list.indexOf(path);
    openLightbox(list, index);
  });

  closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  prevBtn.addEventListener("click", function () { step(-1); });
  nextBtn.addEventListener("click", function () { step(1); });

  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // basic touch swipe
  var touchStartX = null;
  lightbox.addEventListener("touchstart", function (e) {
    touchStartX = e.changedTouches[0].clientX;
  });
  lightbox.addEventListener("touchend", function (e) {
    if (touchStartX === null) return;
    var dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) step(dx > 0 ? -1 : 1);
    touchStartX = null;
  });
})();
