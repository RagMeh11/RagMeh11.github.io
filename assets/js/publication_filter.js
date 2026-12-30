// Search and filters for the publications page.
// Markup: _includes/publication_filter.html. Entry data attributes: _layouts/bib.html.
(function () {
  var form = document.getElementById("pub-filter");
  var list = document.querySelector(".publications");
  if (!form || !list) return;

  var search = document.getElementById("pub-search");
  var year = document.getElementById("pub-year");
  var count = document.getElementById("pub-count");
  var clear = document.getElementById("pub-clear");
  var chips = Array.from(form.querySelectorAll(".pub-chip"));
  var legend = document.querySelector(".pub-legend");

  // Lower-case and drop accents, so "fluhmann" finds "Flühmann".
  function normalise(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  var entries = Array.from(list.querySelectorAll(".pub")).map(function (pub) {
    var abstract = pub.querySelector("div.abstract");
    return {
      row: pub.closest("li"),
      type: pub.dataset.type || "",
      year: pub.dataset.year || "",
      highlights: (pub.dataset.highlights || "").split(" "),
      text: normalise((pub.dataset.search || "") + " " + (abstract ? abstract.textContent : "")),
    };
  });

  // Each year heading is followed by the list of that year's entries.
  var groups = Array.from(list.querySelectorAll("h2.bibliography")).map(function (heading) {
    return { heading: heading, list: heading.nextElementSibling };
  });

  Array.from(new Set(entries.map(function (e) { return e.year; })))
    .filter(Boolean)
    .sort()
    .reverse()
    .forEach(function (y) { year.add(new Option(y, y)); });

  function pressed(filter) {
    return chips
      .filter(function (c) { return c.dataset.filter === filter && c.getAttribute("aria-pressed") === "true"; })
      .map(function (c) { return c.dataset.value; });
  }

  function apply() {
    var words = normalise(search.value).split(" ").filter(Boolean);
    var types = pressed("type");
    var highlights = pressed("highlight");
    var shown = 0;

    form.classList.toggle("has-type", types.length > 0);

    entries.forEach(function (e) {
      var match =
        (!types.length || types.indexOf(e.type) !== -1) &&
        (!year.value || e.year === year.value) &&
        highlights.every(function (h) { return e.highlights.indexOf(h) !== -1; }) &&
        words.every(function (w) { return e.text.indexOf(w) !== -1; });
      e.row.hidden = !match;
      if (match) shown += 1;
    });

    groups.forEach(function (g) {
      var empty = !g.list.querySelector(":scope > li:not([hidden])");
      g.heading.hidden = empty;
      g.list.hidden = empty;
    });

    var active = words.length || types.length || highlights.length || year.value;
    clear.hidden = !active;
    if (!active) count.textContent = entries.length + " publications";
    else if (!shown) count.textContent = "No publications match these filters.";
    else count.textContent = "Showing " + shown + " of " + entries.length + " publications";

    // Keep the filters in the address, so a filtered view can be shared.
    var params = new URLSearchParams();
    if (search.value.trim()) params.set("q", search.value.trim());
    if (types.length) params.set("type", types.join(","));
    if (year.value) params.set("year", year.value);
    if (highlights.length) params.set("highlight", highlights.join(","));
    var query = params.toString();
    history.replaceState(history.state, "", location.pathname + (query ? "?" + query : "") + location.hash);

    // The page height changed: let the scroll progress bar re-measure.
    window.dispatchEvent(new Event("resize"));
  }

  function restore() {
    var params = new URLSearchParams(location.search);
    search.value = params.get("q") || "";
    year.value = params.get("year") || "";
    if (year.selectedIndex === -1) year.value = "";
    chips.forEach(function (c) {
      var on = (params.get(c.dataset.filter) || "").split(",").indexOf(c.dataset.value) !== -1;
      c.setAttribute("aria-pressed", String(on));
    });
  }

  search.addEventListener("input", apply);
  year.addEventListener("change", apply);
  form.addEventListener("submit", function (event) { event.preventDefault(); });
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
      apply();
    });
  });
  clear.addEventListener("click", function () {
    search.value = "";
    year.value = "";
    chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    apply();
    search.focus();
  });

  form.hidden = false;
  if (legend) legend.hidden = true;
  restore();
  apply();
})();
