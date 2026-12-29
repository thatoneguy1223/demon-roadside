// Put your dispatch number here, e.g. "+16365550123", to send requests by text.
const FORM_URL = "https://lucky-waterfall-628e.kadesteven1213.workers.dev/"; // your Cloudflare Worker
const PHONE = "";
const CASH_APP = ""; // your $cashtag, e.g. "$YourName"
const PAYPAL = "";   // your PayPal.Me name

if (PHONE) document.querySelector(".dock").insertAdjacentHTML("afterbegin", `<a class="btn" href="tel:${PHONE}">Call now</a>`);
for (const [host, url] of [["cash.app", CASH_APP && "https://cash.app/" + CASH_APP], ["paypal.com", PAYPAL && "https://paypal.me/" + PAYPAL]]) {
  const link = document.querySelector(`a.pick[href*="${host}"]`);
  if (link && url) link.href = url;
}
const form = document.getElementById("req");
if (form) {
  const $ = id => document.getElementById(id);
  const need = new URLSearchParams(location.search).get("need");
  if ([...$("need").options].some(o => o.value === need)) $("need").value = need;
  $("gps").onclick = () => {
    if (!navigator.geolocation) { $("status").textContent = "GPS isn't available. Type your location."; return; }
    $("status").textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(p => {
      const f = form.elements.Location;
      f.value = (f.value + " https://maps.google.com/?q=" + p.coords.latitude + "," + p.coords.longitude).trim();
      form.oninput();
      $("status").textContent = "Location added.";
    }, () => $("status").textContent = "Couldn't get your location. Type it instead.");
  };
  // keep a draft so a dropped signal or reload doesn't lose what was typed
  const fields = [...form.querySelectorAll("[name]")];
  try {
    const saved = JSON.parse(sessionStorage.getItem("draft")) || {};
    fields.forEach(f => { if (saved[f.name] && !(f.name === "Need" && location.search)) f.value = saved[f.name]; });
  } catch {}
  form.oninput = () => {
    try { sessionStorage.setItem("draft", JSON.stringify(Object.fromEntries(new FormData(form)))); } catch {}
  };
  if (navigator.share) {
    $("share").hidden = false;
    $("share").onclick = () => {
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      data.set("Need", $("need").selectedOptions[0].text);
      navigator.share({ text: "Mobile Demon request\n" + [...data].filter(x => x[1]).map(x => x.join(": ")).join("\n") }).catch(() => {});
    };
  }
  form.onsubmit = async e => {
    e.preventDefault();
    const data = new FormData(form);
    data.set("Need", $("need").selectedOptions[0].text);
    const text = [...data].filter(x => x[1] && x[0] !== "_honey").map(x => x[0] + ": " + x[1]).join("\n");
    $("send").disabled = true;
    $("status").textContent = "Sending…";
    try {
      if (!FORM_URL) throw new Error("FORM_URL is not set");
      const res = await fetch(FORM_URL, {
        method: "POST", headers: { Accept: "application/json" }, body: data, signal: AbortSignal.timeout(15000)
      });
      const out = await res.json();
      if (!res.ok || String(out.success) !== "true") throw new Error(out.message);
      form.reset();
      try { sessionStorage.removeItem("draft"); } catch {}
      $("status").textContent = "Request sent. We'll contact you at the number you gave.";
    } catch {
      $("status").textContent = "Your request didn't send. Try again" + (PHONE ? " or call " + PHONE + "." : " in a minute.");
    }
    $("send").disabled = false;
  };
}
