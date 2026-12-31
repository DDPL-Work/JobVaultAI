const PDF_PAGE_PATTERN = /^(.*?)\s*\(\s*page\s+(\d+)\s*\)\s*(?:\.[a-z0-9]+)?$/i;

/**
 * Extracts PDF base name and page number from backend-rendered PDF page filenames
 * (e.g. "Q (Page 2).png" -> { baseName: "Q", pageNumber: 2 }).
 */
export function parsePdfPageInfo(item) {
  if (!item || typeof item !== "object") return null;

  const rawName = String(item.originalName || item.filename || "").trim();
  const match = rawName.match(PDF_PAGE_PATTERN);
  if (match) {
    const baseName = match[1].trim() || "Document";
    const pageNumber = Number(match[2]) || item.pageNumber || 1;
    return {
      groupKey: item.batch_id || item.parent_pdf || `pdf:${baseName.toLowerCase()}`,
      baseName,
      displayName: baseName.toLowerCase().endsWith(".pdf")
        ? baseName
        : `${baseName}.pdf`,
      pageNumber,
    };
  }

  if (item.batch_id || item.parent_pdf) {
    const baseName = String(item.parent_pdf || item.batch_id)
      .replace(/\.pdf$/i, "")
      .trim();
    return {
      groupKey: item.batch_id || item.parent_pdf,
      baseName: baseName || "Document",
      displayName: `${baseName || "Document"}.pdf`,
      pageNumber: Number(item.pageNumber || 1),
    };
  }

  return null;
}

/**
 * Groups PDF pages sharing the same PDF source into a single row entry while
 * preserving normal single screenshots as individual rows.
 */
export function groupScreenshotsList(items = []) {
  const entries = [];
  const pdfGroupsByKey = new Map();

  items.forEach((item) => {
    const info = parsePdfPageInfo(item);
    if (!info) {
      entries.push({ type: "single", key: `single:${item.id}`, item });
      return;
    }

    if (pdfGroupsByKey.has(info.groupKey)) {
      const existing = pdfGroupsByKey.get(info.groupKey);
      existing.pages.push({ ...item, _pdfPageNumber: info.pageNumber });
      return;
    }

    const group = {
      type: "pdf-group",
      key: info.groupKey,
      groupKey: info.groupKey,
      baseName: info.baseName,
      displayName: info.displayName,
      pages: [{ ...item, _pdfPageNumber: info.pageNumber }],
    };
    pdfGroupsByKey.set(info.groupKey, group);
    entries.push(group);
  });

  // Sort pages ascending inside each PDF group for natural top-to-bottom PDF reading
  entries.forEach((entry) => {
    if (entry.type === "pdf-group") {
      entry.pages.sort((a, b) => (a._pdfPageNumber || 0) - (b._pdfPageNumber || 0));
    }
  });

  return entries;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Opens the grouped PDF directly in a new browser tab.
 * Uses the backend PDF URL if available; otherwise renders all extracted page
 * images inside a Chrome-style dark PDF viewer tab with zoom, page counter, and print.
 */
export function openPdfGroupInNewTab(group) {
  if (!group || !Array.isArray(group.pages) || group.pages.length === 0) {
    return;
  }

  const pages = group.pages;
  const directPdfUrl =
    pages.find((p) => p.pdf_url || p.source_pdf_url)?.pdf_url ||
    pages.find((p) => p.source_pdf_url)?.source_pdf_url ||
    "";

  if (directPdfUrl) {
    window.open(directPdfUrl, "_blank", "noopener,noreferrer");
    return;
  }

  const title = escapeHtml(group.displayName || "Document.pdf");
  const total = pages.length;
  const thumbsHtml = pages
    .map((p, idx) => {
      const pageNum = p._pdfPageNumber || idx + 1;
      const src = escapeHtml(p.image || "");
      return `<button type="button" class="thumb${idx === 0 ? " active" : ""}" data-page="${pageNum}">
        <div class="thumb-img-wrap"><img src="${src}" alt="Page ${pageNum}" loading="lazy" /></div>
        <span class="thumb-num">${pageNum}</span>
      </button>`;
    })
    .join("\n");

  const pagesHtml = pages
    .map((p, idx) => {
      const pageNum = p._pdfPageNumber || idx + 1;
      const src = escapeHtml(p.image || "");
      const alt = escapeHtml(p.originalName || `Page ${pageNum}`);
      return `<section class="page" data-page="${pageNum}">
        <img src="${src}" alt="${alt}" loading="eager" />
      </section>`;
    })
    .join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; height: 100%; background: #525659; color: #f1f3f4; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
    .app { display: flex; flex-direction: column; height: 100vh; }
    .toolbar {
      flex-shrink: 0; z-index: 20; height: 52px;
      background: #323639; box-shadow: 0 2px 8px rgba(0,0,0,0.35);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 14px; gap: 12px;
    }
    .left, .controls, .right { display: flex; align-items: center; gap: 8px; }
    .title { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 28vw; }
    .counter { background: #1f2224; padding: 4px 10px; border-radius: 4px; font-size: 13px; font-variant-numeric: tabular-nums; }
    .sep { width: 1px; height: 22px; background: rgba(255,255,255,0.18); margin: 0 4px; }
    .btn {
      border: none; background: transparent; color: #f1f3f4;
      width: 32px; height: 32px; border-radius: 50%; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 16px; transition: background 0.15s;
    }
    .btn:hover { background: rgba(255,255,255,0.12); }
    .btn-text { width: auto; border-radius: 4px; padding: 0 10px; font-size: 13px; font-weight: 500; }
    .zoom-val { font-size: 13px; min-width: 44px; text-align: center; font-variant-numeric: tabular-nums; background: #1f2224; padding: 4px 8px; border-radius: 4px; }
    .body { flex: 1; min-height: 0; display: flex; overflow: hidden; }
    .sidebar {
      width: 170px; flex-shrink: 0; background: #3c4043;
      border-right: 1px solid rgba(255,255,255,0.08);
      overflow-y: auto; padding: 14px 12px;
      display: flex; flex-direction: column; gap: 14px;
      transition: width 0.2s ease, padding 0.2s ease;
    }
    .sidebar.hidden { width: 0; padding: 0; border-right: none; overflow: hidden; }
    .thumb {
      border: none; background: transparent; padding: 0; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; gap: 6px;
      color: #d2d5d8; flex-shrink: 0;
    }
    .thumb-img-wrap {
      width: 108px; background: #fff; padding: 3px;
      border: 3px solid transparent; border-radius: 3px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
      transition: border-color 0.15s ease;
    }
    .thumb.active .thumb-img-wrap { border-color: #8ab4f8; }
    .thumb-img-wrap img { display: block; width: 100%; height: auto; }
    .thumb-num { font-size: 12px; font-variant-numeric: tabular-nums; }
    .viewer {
      flex: 1; min-width: 0; overflow-y: auto;
      padding: 20px 16px 40px;
      display: flex; flex-direction: column; align-items: center; gap: 18px;
    }
    .page {
      flex-shrink: 0; background: #fff;
      box-shadow: 0 4px 18px rgba(0,0,0,0.38);
      width: min(92%, var(--page-width, 620px));
      transition: width 0.18s ease, transform 0.2s ease;
      transform: rotate(var(--page-rot, 0deg));
    }
    .page img { display: block; width: 100%; height: auto; }
    @media (max-width: 640px) { .sidebar { width: 120px; } .thumb-img-wrap { width: 82px; } .title { max-width: 30vw; } }
    @media print {
      html, body, .app, .body, .viewer { height: auto; overflow: visible; background: #fff; display: block; }
      .toolbar, .sidebar { display: none !important; }
      .viewer { padding: 0; }
      .page { width: 100%; margin: 0; box-shadow: none; transform: none; page-break-after: always; }
    }
  </style>
</head>
<body>
  <div class="app">
    <header class="toolbar">
      <div class="left">
        <button class="btn" id="toggle-sidebar" title="Toggle thumbnails">☰</button>
        <div class="title" title="${title}">${title}</div>
      </div>
      <div class="controls">
        <span class="counter" id="page-counter">1 / ${total}</span>
        <span class="sep"></span>
        <button class="btn" id="zoom-out" title="Zoom out">−</button>
        <span class="zoom-val" id="zoom-val">75%</span>
        <button class="btn" id="zoom-in" title="Zoom in">+</button>
        <span class="sep"></span>
        <button class="btn" id="rotate-btn" title="Rotate 90°">↻</button>
      </div>
      <div class="right">
        <button class="btn btn-text" id="print-btn" title="Print / Save as PDF">Print / Save PDF</button>
      </div>
    </header>
    <div class="body">
      <aside class="sidebar" id="sidebar">${thumbsHtml}</aside>
      <main class="viewer" id="viewer">${pagesHtml}</main>
    </div>
  </div>
  <script>
    (function () {
      let zoom = 75;
      let rot = 0;
      const baseWidth = 820;
      const sidebar = document.getElementById("sidebar");
      const viewer = document.getElementById("viewer");
      const zoomVal = document.getElementById("zoom-val");
      const counter = document.getElementById("page-counter");
      const total = ${total};
      const sections = Array.from(document.querySelectorAll(".page"));
      const thumbs = Array.from(document.querySelectorAll(".thumb"));

      const applyZoom = () => {
        zoom = Math.max(40, Math.min(220, zoom));
        zoomVal.textContent = zoom + "%";
        viewer.style.setProperty("--page-width", Math.round((baseWidth * zoom) / 100) + "px");
      };
      const setActive = (pageNum) => {
        counter.textContent = pageNum + " / " + total;
        thumbs.forEach((t) => {
          t.classList.toggle("active", Number(t.dataset.page) === pageNum);
        });
      };

      document.getElementById("toggle-sidebar").addEventListener("click", () => {
        sidebar.classList.toggle("hidden");
      });
      document.getElementById("zoom-in").addEventListener("click", () => { zoom += 15; applyZoom(); });
      document.getElementById("zoom-out").addEventListener("click", () => { zoom -= 15; applyZoom(); });
      document.getElementById("rotate-btn").addEventListener("click", () => {
        rot = (rot + 90) % 360;
        viewer.style.setProperty("--page-rot", rot + "deg");
      });
      document.getElementById("print-btn").addEventListener("click", () => window.print());

      thumbs.forEach((t) => {
        t.addEventListener("click", () => {
          const target = sections.find((s) => Number(s.dataset.page) === Number(t.dataset.page));
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            setActive(Number(t.dataset.page));
          }
        });
      });

      viewer.addEventListener("scroll", () => {
        const viewerTop = viewer.getBoundingClientRect().top;
        const mid = viewerTop + viewer.clientHeight * 0.35;
        let current = 1;
        for (const s of sections) {
          const rect = s.getBoundingClientRect();
          if (rect.top <= mid && rect.bottom >= viewerTop) current = Number(s.dataset.page) || current;
        }
        setActive(current);
      }, { passive: true });

      applyZoom();
    })();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
}
