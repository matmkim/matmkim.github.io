(function () {
  const PDF_LOAD_TIMEOUT_MS = 10000;
  const PDF_VIEW_OPTIONS = "toolbar=1&navpanes=0&scrollbar=1&view=FitH&pagemode=none";

  function isMobile() {
    return /iPad|iPhone|iPod|Android/.test(navigator.userAgent);
  }

  function isGoogleDrivePreview(url) {
    return /^https:\/\/drive\.google\.com\/file\/d\/[^/]+\/preview/i.test(url);
  }

  function viewerUrl(pdfPath) {
    if (isGoogleDrivePreview(pdfPath)) {
      return pdfPath;
    }

    const pdfUrl = new URL(pdfPath, window.location.href).href;
    if (isMobile()) {
      // iOS Safari cannot scroll a multi-page PDF inside an iframe, and
      // Android Chrome does not render one there at all.
      return "https://docs.google.com/viewer?embedded=true&url=" + encodeURIComponent(pdfUrl);
    }
    return pdfUrl + "#" + PDF_VIEW_OPTIONS;
  }

  function init() {
    const container = document.querySelector(".pdf-container[data-pdf-url]");
    const iframe = document.getElementById("pdf-iframe");
    const loading = document.getElementById("pdf-loading");
    const fallback = document.getElementById("pdf-fallback");

    if (!container || !iframe || !loading || !fallback) {
      return;
    }

    let pdfLoaded = false;

    const loadTimeout = setTimeout(function () {
      if (!pdfLoaded) {
        loading.classList.add("hidden");
        fallback.style.display = "block";
      }
    }, PDF_LOAD_TIMEOUT_MS);

    iframe.addEventListener("load", function () {
      pdfLoaded = true;
      clearTimeout(loadTimeout);
      loading.classList.add("hidden");
    });

    // Set the source only now, after the listener is attached: a fast PDF
    // that starts from the HTML can finish first and leave the overlay up.
    iframe.src = viewerUrl(container.getAttribute("data-pdf-url"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
