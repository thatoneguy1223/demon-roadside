// Put your dispatch number here, e.g. "+16365550123", to send requests by text.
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
  if (PHONE) $("send").textContent = "Text my request";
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
    const text = "Mobile Demon request\n" + [...data].filter(x => x[1]).map(x => x[0] + ": " + x[1]).join("\n");
    $("out").value = text;
    $("out").hidden = false;
    if (PHONE) {
      $("status").textContent = "Opening your messages. Press send there.";
      location.href = "sms:" + PHONE + "?&body=" + encodeURIComponent(text);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      $("status").textContent = "Copied. Paste it into a message to Mobile Demon. It has not been sent yet.";
    } catch {
      $("out").select();
      $("status").textContent = "Copy the text below and message it to Mobile Demon.";
    }
  };
}
