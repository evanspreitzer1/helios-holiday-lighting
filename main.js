// Quote form: validate, then email the request through FormSubmit.
(function () {
  var form = document.getElementById("quote-form");
  if (!form) return;
  var ENDPOINT = "https://formsubmit.co/ajax/heliosholidaylighting@gmail.com";

  function setErr(name, msg) {
    var el = form.querySelector('[data-for="' + name + '"]');
    if (el) el.textContent = msg || "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (n) { return (form.elements[n].value || "").trim(); };
    var ok = true;
    setErr("name"); setErr("phone"); setErr("email"); setErr("address");
    if (v("name").length < 2) { setErr("name", "Please enter your name."); ok = false; }
    if (v("phone").replace(/\D/g, "").length < 10) { setErr("phone", "Please enter a 10-digit phone number."); ok = false; }
    if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) { setErr("email", "That email doesn't look right."); ok = false; }
    if (v("address").length < 4) { setErr("address", "Please enter the home's address."); ok = false; }
    if (!ok) return;

    var btn = form.querySelector(".submit");
    var note = document.getElementById("form-note");
    btn.disabled = true;
    btn.textContent = "Sending...";

    var payload = {
      name: v("name"),
      phone: v("phone"),
      email: v("email"),
      address: v("address"),
      service: v("service"),
      message: v("message"),
      _honey: v("_honey"),
      _subject: "New Helios quote request: " + v("name"),
      _template: "table",
      _captcha: "false"
    };

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { if (!r.ok) throw new Error("bad status"); return r.json(); })
      .then(function () {
        // Meta Pixel: count a Lead only after the request actually went through.
        if (typeof window.fbq === "function") {
          window.fbq("track", "Lead", { content_name: "Quote request", content_category: payload.service });
        }
        var first = v("name").split(" ")[0];
        document.getElementById("form-wrap").innerHTML =
          '<div class="form sent" role="status"><h3>Thanks, ' +
          first.replace(/[<>&"]/g, "") +
          '.</h3><p>We got your request and will be in touch soon.</p></div>';
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = "Send request";
        note.className = "err";
        note.style.textAlign = "center";
        note.innerHTML = 'Something went wrong. Please call us at <a href="tel:+13212106827">(321) 210-6827</a>.';
      });
  });
})();

// Meta Pixel: count taps on the phone number as a Contact.
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest('a[href^="tel:"]');
  if (a && typeof window.fbq === "function") window.fbq("track", "Contact", { content_name: "Phone call" });
});
