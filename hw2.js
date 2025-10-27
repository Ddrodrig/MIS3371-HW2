/*
Name: Danelis Rodriguez Urbina
File: hw2.js
Date: 10/20/2025
Version: 4.0
*/

// ============== 0) ON LOAD =================
document.addEventListener("DOMContentLoaded", () => {
  // Date in header
  const todayEl = document.getElementById("today");
  if (todayEl) {
    const d = new Date();
    todayEl.textContent = d.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Slider live label
  updateSeverityLabel();
  const sev = document.getElementById("severity");
  if (sev) sev.addEventListener("input", updateSeverityLabel);

  // Keep Submit disabled until after a clean Review
  const submitBtn = document.getElementById("submitBtn");
  if (submitBtn) submitBtn.disabled = true;

  // Clear review/messages on reset
  const form = document.getElementById("patientForm");
  if (form) {
    form.addEventListener("reset", () => {
      setTimeout(() => startOver(), 0);
    });
  }
});

// ============== Helpers ====================
function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = msg || "";
}
function clearErr(id) { setErr(id, ""); }
function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}
function byId(id) { return document.getElementById(id); }

// ============== Field Validators ============
function validateFname() {
  const v = val("fname");
  const ok = /^[A-Za-z'-]{1,30}$/.test(v);
  setErr("fname-error", ok ? "" : "First name: letters, apostrophes, dashes only (1–30).");
  return ok;
}
function validateMini() {
  const v = val("mini");
  const ok = v === "" || /^[A-Za-z]$/.test(v);
  setErr("mini-error", ok ? "" : "Middle initial must be a single letter or blank.");
  return ok;
}
function validateLname() {
  const v = val("lname");
  const ok = /^[A-Za-z'-]{1,30}$/.test(v);
  setErr("lname-error", ok ? "" : "Last name: letters, apostrophes, dashes only (1–30).");
  return ok;
}

function validateDob() {
  const dobEl = byId("dob");
  if (!dobEl) return false;
  const entered = dobEl.value;
  if (!entered) {
    setErr("dob-error", "Date of birth is required.");
    return false;
  }
  const date = new Date(entered);
  const now = new Date();
  const maxDate = new Date();
  maxDate.setFullYear(now.getFullYear() - 120);

  if (date > now) {
    setErr("dob-error", "Date can't be in the future");
    dobEl.value = "";
    return false;
  } else if (date < maxDate) {
    setErr("dob-error", "Date can't be more than 120 years ago");
    dobEl.value = "";
    return false;
  }
  clearErr("dob-error");
  return true;
}

function validateSsn() {
  const s = val("ssn");
  const ssnR = /^[0-9]{3}-?[0-9]{2}-?[0-9]{4}$/;
  const ok = ssnR.test(s);
  setErr("ssn-error", ok ? "" : "Please enter a valid SSN");
  return ok;
}

function validateAddress1() {
  const ok = val("address1").length >= 2;
  setErr("address1-error", ok ? "" : "Street address required.");
  return ok;
}
function validateAddress2() {
  clearErr("address2-error"); // optional field
  return true;
}
function validateCity() {
  const ok = /^[A-Za-z ]{1,30}$/.test(val("city"));
  setErr("city-error", ok ? "" : "City: letters and spaces only.");
  return ok;
}
function validateState() {
  const state = val("state");
  const ok = !!state;
  setErr("state-error", ok ? "" : "Please select a state.");
  return ok;
}

function validateZcode() {
  const zipEl = byId("zcode");
  if (!zipEl) return false;
  let digits = zipEl.value.replace(/\D/g, "");

  if (!digits) {
    setErr("zcode-error", "Zip code can't be blank");
    return false;
  }
  if (digits.length < 5) {
    setErr("zcode-error", "ZIP must be 5 digits (or ZIP+4).");
    return false;
  }
  if (digits.length > 9) {
    setErr("zcode-error", "ZIP must be 5 digits (or ZIP+4).");
    return false;
  }
  // Normalize display
  zipEl.value = digits.length > 5 ? `${digits.slice(0,5)}-${digits.slice(5,9)}` : digits.slice(0,5);
  clearErr("zcode-error");
  return true;
}

function validateEmail() {
  const e = val("email");
  if (e === "") {
    setErr("email-error", "Email can't be blank.");
    return false;
  }
  const emailR = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,20})+$/;
  const ok = emailR.test(e);
  setErr("email-error", ok ? "" : "Enter a valid email address.");
  return ok;
}

function validatePhone() {
  const el = byId("phone");
  if (!el) return false;
  let digits = el.value.replace(/\D/g, "");
  if (digits.length === 0) {
    setErr("phone-error", "Phone number can't be blank.");
    return false;
  }
  if (digits.length !== 10) {
    setErr("phone-error", "Enter a 10-digit phone number.");
    return false;
  }
  el.value = `${digits.slice(0,3)}-${digits.slice(3,6)}-${digits.slice(6)}`;
  clearErr("phone-error");
  return true;
}

function validateUID() {
  const uidEl = byId("uid");
  if (!uidEl) return false;
  let uid = uidEl.value.toLowerCase();
  uidEl.value = uid;

  if (uid.length === 0) {
    setErr("uid-error", "User ID can't be blank");
    return false;
  }
  if (!isNaN(uid.charAt(0))) {
    setErr("uid-error", "User ID can't start with a number");
    return false;
  }
  const regex = /^[a-zA-Z0-9_-]+$/;
  if (!regex.test(uid)) {
    setErr("uid-error", "Only letters, numbers, underscores, and dashes");
    return false;
  } else if (uid.length < 5) {
    setErr("uid-error", "User ID must be at least 5 characters");
    return false;
  } else if (uid.length > 30) {
    setErr("uid-error", "User ID can't exceed 30 characters");
    return false;
  }
  clearErr("uid-error");
  return true;
}

// Password message helper
function setPwMsg(list) {
  const m1 = byId("msg1"), m2 = byId("msg2"), m3 = byId("msg3"), m4 = byId("msg4");
  if (m1) m1.textContent = list[0] || "";
  if (m2) m2.textContent = list[1] || "";
  if (m3) m3.textContent = list[2] || "";
  if (m4) m4.textContent = list[3] || "";
}

function validatePword() {
  const uid = val("uid").toLowerCase();
  const p = val("pword");
  const errors = [];

  if (p.length < 8) errors.push("At least 8 characters");
  if (!/[a-z]/.test(p)) errors.push("Enter at least one lowercase letter");
  if (!/[A-Z]/.test(p)) errors.push("Enter at least one uppercase letter");
  if (!/[0-9]/.test(p)) errors.push("Enter at least one number");
  if (!/[!\@#\$%&*\-_\.\+\\\(\)]/.test(p)) errors.push("Enter at least one special character");
  if (/\s|["']/.test(p)) errors.push("No spaces or quotes allowed");
  if (uid && p.toLowerCase().includes(uid)) errors.push("Password can't contain user ID");

  if (errors.length === 0) {
    setPwMsg(["Password meets all rules.", "", "", ""]);
    clearErr("pword1-error");
    return true;
  } else {
    setPwMsg(errors.slice(0, 4));
    setErr("pword1-error", "Password needs attention.");
    return false;
  }
}

function confirmPword() {
  const p1 = val("pword");
  const p2 = val("pword2");
  if (p1 !== p2) {
    setErr("pword2-error", "Passwords don't match");
    return false;
  } else {
    setErr("pword2-error", "Passwords match");
    return true;
  }
}

function validateDesc() {
  const t = val("notes");
  const ok = t.length >= 150 || (t.match(/\n/g) || []).length >= 2; // ~3 lines
  setErr("notes-error", ok ? "" : "Please provide at least ~3 lines (~150 chars).");
  return ok;
}

// ============== Slider & Reset =============
function updateSeverityLabel() {
  const sev = byId("severity");
  const lab = byId("severity-label");
  if (sev && lab) lab.textContent = sev.value;
}
function startOver() {
  [
    "fname-error","mini-error","lname-error","dob-error","email-error","ssn-error",
    "address1-error","address2-error","city-error","state-error","zcode-error",
    "phone-error","uid-error","pword1-error","pword2-error","notes-error"
  ].forEach(clearErr);
  setPwMsg(["","","",""]);
  removeReview();
  const submitBtn = byId("submitBtn");
  if (submitBtn) submitBtn.disabled = true;
}

// ============== Review Renderer ============
function reviewInput() {
  let ok = true;
  ok = validateFname() && ok;
  ok = validateMini() && ok;
  ok = validateLname() && ok;
  ok = validateDob() && ok;
  ok = validateEmail() && ok;
  ok = validateSsn() && ok;
  ok = validateAddress1() && ok;
  ok = validateAddress2() && ok; // optional
  ok = validateCity() && ok;
  ok = validateState() && ok;
  ok = validateZcode() && ok;
  ok = validatePhone() && ok;
  ok = validateUID() && ok;
  ok = validatePword() && ok;
  ok = confirmPword() && ok;
  ok = validateDesc() && ok;

  if (!ok) {
    alert("Please fix the highlighted errors before review.");
    return false;
  }

  const form = byId("patientForm");
  if (!form) return false;

  let out = "<table class='output'><tr><th colspan='2'>PLEASE REVIEW THIS INFORMATION</th></tr>";
  const row = (label, value) =>
    (out += `<tr><td class='label' align='right'><strong>${label}</strong></td><td class='value'>${value}</td></tr>`);

  // Name
  row("First Name", val("fname") || "&nbsp;");
  row("Middle Initial", val("mini") || "(none)");
  row("Last Name", val("lname") || "&nbsp;");

  // Demographics
  row("Date of Birth", val("dob"));
  row("Email", val("email"));
  row("Phone", val("phone"));

  // Address
  row("Address 1", val("address1"));
  row("Address 2", val("address2") || "(none)");
  row("City", val("city"));
  row("State", val("state"));
  row("ZIP", val("zcode"));

  // Insurance
  const insurance = (form.insurance && [...form.insurance].find(r => r.checked))?.value || "(not selected)";
  row("Insurance Status", insurance);
  row("Insurance Number", val("insNum") || "(none)");
  row("Insurance Carrier", val("insCarrier") || "(none)");

  // Vaccination
  const vaccinated = (form.vaccinated && [...form.vaccinated].find(r => r.checked))?.value || "(not selected)";
  row("Vaccinated?", vaccinated);

  // Checkboxes
  const symptoms = [...form.querySelectorAll('input[name="symptoms[]"]:checked')].map(c => c.value);
  row("Symptoms", symptoms.length ? symptoms.join(", ") : "None selected");

  const history = [...form.querySelectorAll('input[name="history[]"]:checked')].map(c => c.value);
  row("Medical History", history.length ? history.join(", ") : "None selected");

  const vaccinations = [...form.querySelectorAll('input[name="vaccinations[]"]:checked')].map(c => c.value);
  row("Vaccinations", vaccinations.length ? vaccinations.join(", ") : "None selected");

  // Slider + Notes
  row("Severity (1–10)", byId("severity") ? byId("severity").value : "");
  row("Other Notes", (val("notes") || "").replace(/\n/g, "<br>"));

  // Credentials (mask password)
  row("User ID", val("uid"));
  row("Password", "Meets rules (hidden)");

  out += "</table>";

  const show = byId("showInput");
  if (show) show.innerHTML = out;

  const submitBtn = byId("submitBtn");
  if (submitBtn) submitBtn.disabled = false;

  return true;
}

function removeReview() {
  const show = byId("showInput");
  if (show) show.innerHTML = "";
}

// ============== Optional extras ============
function validateInsNum() { clearErr("insNum-error"); return true; }
function validateInsCarrier() { clearErr("insCarrier-error"); return true; }