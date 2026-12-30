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
    /* Full city index for the search box. Only the top cities are static
       links in the HTML (the complete directory lives on
       gift-delivery-india.html); the rest are added to the DOM on demand so
       the sitewide footer stays lean for crawlers and page weight. */
    const ALL_CITIES = [["agra","Agra"],["ahmedabad","Ahmedabad"],["ajmer","Ajmer"],["ambala","Ambala"],["amravati","Amravati"],["amritsar","Amritsar"],["asansol","Asansol"],["aurangabad","Aurangabad"],["bareilly","Bareilly"],["belagavi","Belagavi"],["bengaluru","Bengaluru"],["berhampur","Berhampur"],["bhilai","Bhilai"],["bhopal","Bhopal"],["bhubaneswar","Bhubaneswar"],["bikaner","Bikaner"],["chandigarh","Chandigarh"],["chennai","Chennai"],["coimbatore","Coimbatore"],["cuttack","Cuttack"],["dehradun","Dehradun"],["delhi","Delhi"],["delhi-ncr","Delhi NCR"],["dhanbad","Dhanbad"],["durgapur","Durgapur"],["erode","Erode"],["faridabad","Faridabad"],["gaya","Gaya"],["ghaziabad","Ghaziabad"],["gorakhpur","Gorakhpur"],["guntur","Guntur"],["gurugram","Gurugram"],["guwahati","Guwahati"],["gwalior","Gwalior"],["haridwar","Haridwar"],["hubballi","Hubballi"],["hyderabad","Hyderabad"],["indore","Indore"],["jabalpur","Jabalpur"],["jaipur","Jaipur"],["jalandhar","Jalandhar"],["jammu","Jammu"],["jamnagar","Jamnagar"],["jamshedpur","Jamshedpur"],["jhansi","Jhansi"],["jodhpur","Jodhpur"],["kanpur","Kanpur"],["kochi","Kochi"],["kolhapur","Kolhapur"],["kolkata","Kolkata"],["kollam","Kollam"],["kota","Kota"],["kozhikode","Kozhikode"],["lucknow","Lucknow"],["ludhiana","Ludhiana"],["madurai","Madurai"],["mangaluru","Mangaluru"],["mathura","Mathura"],["meerut","Meerut"],["mumbai","Mumbai"],["mysuru","Mysuru"],["nagpur","Nagpur"],["nashik","Nashik"],["nellore","Nellore"],["noida","Noida"],["panaji","Panaji"],["panipat","Panipat"],["patiala","Patiala"],["patna","Patna"],["prayagraj","Prayagraj"],["puducherry","Puducherry"],["pune","Pune"],["raipur","Raipur"],["rajahmundry","Rajahmundry"],["rajkot","Rajkot"],["ranchi","Ranchi"],["rourkela","Rourkela"],["salem","Salem"],["shahjahanpur","Shahjahanpur"],["shillong","Shillong"],["siliguri","Siliguri"],["solapur","Solapur"],["srinagar","Srinagar"],["surat","Surat"],["thane","Thane"],["thanjavur","Thanjavur"],["thiruvananthapuram","Thiruvananthapuram"],["thrissur","Thrissur"],["tiruchirappalli","Tiruchirappalli"],["tirunelveli","Tirunelveli"],["tirupati","Tirupati"],["tiruppur","Tiruppur"],["udaipur","Udaipur"],["ujjain","Ujjain"],["vadodara","Vadodara"],["varanasi","Varanasi"],["vellore","Vellore"],["vijayawada","Vijayawada"],["visakhapatnam","Visakhapatnam"],["warangal","Warangal"]];
    const staticItems = Array.from(cityList.children);
    const hubItem = staticItems.find((li) => li.classList.contains("hub"));
    const hubLink = hubItem && hubItem.querySelector("a");
    const prefix = /^\.\.\//.test(hubLink ? hubLink.getAttribute("href") || "" : "") ? "../" : "";
    const extra = new Map();

    function itemFor(slug, name) {
      const href = prefix + "gift-delivery-" + slug + ".html";
      let li = staticItems.find((el) => {
        const a = el.querySelector("a");
        return a && a.getAttribute("href") === href;
      });
      if (li) return li;
      if (!extra.has(slug)) {
        li = document.createElement("li");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = name;
        li.appendChild(a);
        cityList.appendChild(li);
        extra.set(slug, li);
      }
      return extra.get(slug);
    }

    function render() {
      const raw = cityInput.value.trim();
      const v = raw.toLowerCase();
      let shown = 0;
      extra.forEach((li) => li.remove());
      extra.clear();
      staticItems.forEach((li) => { li.style.display = li === hubItem ? "" : "none"; });
      if (!v) {
        staticItems.forEach((li) => { li.style.display = ""; });
      } else {
        ALL_CITIES.forEach(([slug, name]) => {
          if (name.toLowerCase().includes(v) || slug.includes(v)) {
            const li = itemFor(slug, name);
            li.style.display = "";
            shown++;
          }
        });
      }
      if (cityClear) cityClear.classList.toggle("show", !!v);
      cityStatus.textContent = v
        ? shown + " of " + ALL_CITIES.length + " cities match \"" + raw + "\""
        : "";
    }

    cityInput.addEventListener("input", render);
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
