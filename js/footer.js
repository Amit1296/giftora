(() => {
  if (window.__gtFooterInit) return;
  window.__gtFooterInit = true;

  const form = document.getElementById("gtForm");
  const ok = document.getElementById("gtOk");
  const email = document.getElementById("gtEmail");

  if (form && ok && email) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector("button");
      const value = email.value.trim();
      if (!value) return;
      if (btn) btn.disabled = true;
      try {
        const res = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: value, source: "footer" }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          ok.textContent = data.exists
            ? "You're already on the list — we'll be in touch!"
            : "You're on the list. Check your inbox!";
          ok.classList.add("show");
          form.reset();
        } else {
          ok.textContent = data.message || "Something went wrong. Please try again.";
          ok.style.color = "#fca5a5";
          ok.classList.add("show");
        }
      } catch (err) {
        ok.textContent = "Network error. Please try again.";
        ok.style.color = "#fca5a5";
        ok.classList.add("show");
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  const cityInput = document.getElementById("gtCity");
  const cityList = document.getElementById("gtCityList");
  const cityClear = document.getElementById("gtCityClear");
  const cityStatus = document.getElementById("gtCityStatus");

  if (cityInput && cityList && cityStatus) {
    let items = Array.from(cityList.children);
    let total = items.length;
    let hydrated = false;

    function render() {
      const v = cityInput.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const hit = !v || li.textContent.toLowerCase().includes(v);
        li.style.display = hit ? "" : "none";
        if (hit) shown++;
      });
      if (cityClear) cityClear.classList.toggle("show", !!v);
      cityStatus.textContent = v
        ? shown + " of " + total + " cities match \"" + cityInput.value.trim() + "\""
        : "";
    }

    /* Pages ship only the metro grid so crawlers get a light footer. The full
       city list is fetched the first time a visitor actually uses the search,
       so the filter still covers every city without 100 links in the HTML. */
    async function hydrate() {
      if (hydrated) return;
      hydrated = true;
      try {
        const res = await fetch("/js/cities.json", { cache: "force-cache" });
        const cities = await res.json();
        if (!Array.isArray(cities) || !cities.length) return;
        const anyCity = cityList.querySelector('a[href*="gift-delivery-"]');
        const prefix = anyCity
          ? anyCity.getAttribute("href").replace(/gift-delivery-[^/]*$/, "")
          : (/\/products\//.test(location.pathname) ? "../" : "");
        const hub = cityList.querySelector("li.hub");
        const frag = document.createDocumentFragment();
        if (hub) frag.appendChild(hub.cloneNode(true));
        cities.forEach((c) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = prefix + "gift-delivery-" + c.slug + ".html";
          a.textContent = c.name;
          li.appendChild(a);
          frag.appendChild(li);
        });
        cityList.replaceChildren(frag);
        items = Array.from(cityList.children);
        total = items.length;
        render();
      } catch (e) {
        /* keep the trimmed metro grid if the feed cannot be loaded */
      }
    }

    cityInput.addEventListener("focus", hydrate);
    cityInput.addEventListener("input", () => {
      if (!hydrated) hydrate();
      render();
    });
    cityInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        cityInput.value = "";
        render();
      }
    });
    if (cityClear) {
      cityClear.addEventListener("click", () => {
        cityInput.value = "";
        render();
        cityInput.focus();
      });
    }
  }
})();