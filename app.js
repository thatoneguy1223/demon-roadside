// Put your dispatch number here, e.g. "+16365550123", to send requests by text.
const PHONE = "";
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
      $("status").textContent = "Location added.";
    }, () => $("status").textContent = "Couldn't get your location. Type it instead.");
  };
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
