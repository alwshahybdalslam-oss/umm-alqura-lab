const PATIENT_KEY = "ummAlqura_patient";
const SELECTED_TESTS_KEY = "ummAlqura_selectedTests";
const BOOKINGS_KEY = "ummAlqura_bookings";
const HOME_VISIT_FEE = 60;

// القيم المرجعية لكل تحليل لتجهيز التقرير في صفحة استلام النتائج
const TEST_RESULTS_DATA = {
  cbc: { value: "13.8", unit: "g/dL", range: "12.0 - 16.0", status: "طبيعي" },
  fbs: { value: "94", unit: "mg/dL", range: "70 - 100", status: "طبيعي" },
  hba1c: { value: "5.4", unit: "%", range: "4.0 - 5.6", status: "طبيعي" },
  lipid: { value: "218", unit: "mg/dL", range: "أقل من 200", status: "مرتفع قليلاً" },
  liver: { value: "29", unit: "U/L", range: "7 - 56", status: "طبيعي" },
  kidney: { value: "0.9", unit: "mg/dL", range: "0.6 - 1.2", status: "طبيعي" },
  tsh: { value: "2.3", unit: "mIU/L", range: "0.4 - 4.0", status: "طبيعي" },
  vitd: { value: "19", unit: "ng/mL", range: "30 - 100", status: "منخفض" }
};

const bookingForm = document.querySelector("#bookingForm");
const errorBox = document.querySelector("#bookingErrorBox");
const successBox = document.querySelector("#bookingSuccessBox");
const confirmationSection = document.querySelector("#confirmationSection");
const confirmationDetails = document.querySelector("#confirmationDetails");

const visitTypeRadios = document.querySelectorAll('input[name="visitType"]');
const labBranchSection = document.querySelector("#labBranchSection");
const homeAddressSection = document.querySelector("#homeAddressSection");
const visitDateInput = document.querySelector("#visitDate");

const summaryContent = document.querySelector("#bookingSummaryContent");
const fastingNotice = document.querySelector("#fastingNotice");
const recentBookingsList = document.querySelector("#recentBookingsList");

function getPatient() {
  const raw = localStorage.getItem(PATIENT_KEY);
  return raw ? JSON.parse(raw) : null;
}

function getSelectedTests() {
  const raw = localStorage.getItem(SELECTED_TESTS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getBookings() {
  const raw = localStorage.getItem(BOOKINGS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getSelectedVisitType() {
  const checked = document.querySelector('input[name="visitType"]:checked');
  return checked ? checked.value : "lab";
}

// منع اختيار تاريخ قديم قبل النهاردة
function setMinimumDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const minDate = `${year}-${month}-${day}`;
  visitDateInput.min = minDate;
  if (!visitDateInput.value) {
    visitDateInput.value = minDate;
  }
}

// إظهار أو إخفاء حقول العنوان حسب نوع الزيارة
function toggleVisitSections() {
  const visitType = getSelectedVisitType();
  if (visitType === "home") {
    homeAddressSection.classList.remove("hidden");
    labBranchSection.classList.add("hidden");
  } else {
    homeAddressSection.classList.add("hidden");
    labBranchSection.classList.remove("hidden");
  }
  renderSidebarSummary();
}

function renderSidebarSummary() {
  summaryContent.textContent = "";
  fastingNotice.textContent = "";
  fastingNotice.classList.add("hidden");

  const patient = getPatient();
  const tests = getSelectedTests();
  const visitType = getSelectedVisitType();

  const patientDiv = document.createElement("div");
  patientDiv.className = "summary-box";
  patientDiv.style.marginBottom = "12px";

  if (patient) {
    const p1 = document.createElement("p");
    p1.textContent = `المريض: ${patient.fullName}`;
    const p2 = document.createElement("p");
    p2.textContent = `الموبايل: ${patient.phone}`;
    patientDiv.appendChild(p1);
    patientDiv.appendChild(p2);
  } else {
    const p = document.createElement("p");
    p.textContent = "لم يتم تسجيل بيانات المريض بعد.";
    const link = document.createElement("a");
    link.href = "index.html";
    link.textContent = "اذهب لتسجيل البيانات أولاً";
    link.style.color = "#1b4d3e";
    link.style.fontWeight = "600";
    patientDiv.appendChild(p);
    patientDiv.appendChild(link);
  }
  summaryContent.appendChild(patientDiv);

  if (tests.length === 0) {
    const msg = document.createElement("p");
    msg.className = "muted-text";
    msg.textContent = "لا توجد تحاليل مختارة حتى الآن.";
    const link = document.createElement("a");
    link.href = "tests.html";
    link.className = "btn btn-outline btn-block";
    link.style.marginTop = "10px";
    link.textContent = "اختيار التحاليل من الدليل";
    summaryContent.appendChild(msg);
    summaryContent.appendChild(link);
    return;
  }

  const ul = document.createElement("ul");
  ul.className = "info-list";
  let testsSubtotal = 0;
  let needsFasting = false;

  tests.forEach((test) => {
    testsSubtotal += test.price;
    if (test.fasting && test.fasting.includes("صيام") && !test.fasting.includes("لا يشترط")) {
      needsFasting = true;
    }

    const li = document.createElement("li");
    li.textContent = `${test.name} — ${test.price} ج.م`;
    ul.appendChild(li);
  });

  summaryContent.appendChild(ul);

  const visitFee = visitType === "home" ? HOME_VISIT_FEE : 0;
  const total = testsSubtotal + visitFee;

  const costBox = document.createElement("div");
  costBox.className = "summary-box";
  costBox.style.marginTop = "12px";

  const pSub = document.createElement("p");
  pSub.textContent = `تكلفة التحاليل: ${testsSubtotal} ج.م`;

  const pFee = document.createElement("p");
  pFee.textContent =
    visitType === "home"
      ? `رسوم الزيارة المنزلية: ${visitFee} ج.م`
      : "رسوم زيارة المعمل: مجاناً";

  const pTotal = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = `الإجمالي المطلوب: ${total} ج.م`;
  pTotal.appendChild(strong);

  costBox.appendChild(pSub);
  costBox.appendChild(pFee);
  costBox.appendChild(pTotal);
  summaryContent.appendChild(costBox);

  if (needsFasting) {
    fastingNotice.textContent =
      "تنبيه: يوجد ضمن اختياراتك تحاليل تتطلب صيام من 8 إلى 12 ساعة قبل سحب العينة (مسموح بالماء فقط).";
    fastingNotice.classList.remove("hidden");
  }
}

function renderRecentBookings() {
  const bookings = getBookings();
  recentBookingsList.textContent = "";

  if (bookings.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted-text";
    empty.textContent = "لا توجد حجوزات مسجلة على هذا الجهاز بعد.";
    recentBookingsList.appendChild(empty);
    return;
  }

  const ul = document.createElement("ul");
  ul.className = "info-list";

  bookings.slice(0, 5).forEach((b) => {
    const li = document.createElement("li");
    const codeStrong = document.createElement("strong");
    codeStrong.textContent = b.code;

    const details = document.createElement("span");
    details.textContent = ` — ${b.date} (${b.visitTypeLabel}) | ${b.total} ج.م`;

    li.appendChild(codeStrong);
    li.appendChild(details);
    ul.appendChild(li);
  });

  recentBookingsList.appendChild(ul);
}

function showErrors(errors) {
  errorBox.textContent = "";
  successBox.classList.remove("show");

  const title = document.createElement("strong");
  title.textContent = "يرجى استكمال البيانات التالية:";
  errorBox.appendChild(title);

  const ul = document.createElement("ul");
  errors.forEach((msg) => {
    const li = document.createElement("li");
    li.textContent = msg;
    ul.appendChild(li);
  });

  errorBox.appendChild(ul);
  errorBox.classList.add("show");
}

function generateBookingCode() {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `UQ-2026-${randomNum}`;
}

function showConfirmation(booking) {
  confirmationDetails.textContent = "";

  const lines = [
    `كود الحجز: ${booking.code}`,
    `اسم المريض: ${booking.patient.fullName}`,
    `رقم الموبايل: ${booking.patient.phone}`,
    `نوع الخدمة: ${booking.visitTypeLabel}`,
    `المكان: ${booking.location}`,
    `التاريخ والوقت: ${booking.date} | ${booking.timeSlot}`,
    `عدد التحاليل: ${booking.tests.length}`,
    `الإجمالي: ${booking.total} ج.م`
  ];

  lines.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    confirmationDetails.appendChild(p);
  });

  confirmationSection.classList.remove("hidden");
  confirmationSection.scrollIntoView({ behavior: "smooth" });
}

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const patient = getPatient();
  const tests = getSelectedTests();
  const visitType = getSelectedVisitType();
  const date = visitDateInput.value;
  const timeSlot = bookingForm.timeSlot.value;
  const branch = bookingForm.branch.value;
  const area = bookingForm.area.value.trim();
  const address = bookingForm.address.value.trim();
  const paymentMethod = bookingForm.paymentMethod.value;

  const errors = [];

  if (!patient) {
    errors.push("يجب تسجيل بيانات المريض أولاً من صفحة «بيانات المريض».");
  }

  if (tests.length === 0) {
    errors.push("يجب اختيار تحليل واحد على الأقل من صفحة «دليل التحاليل».");
  }

  if (!date) {
    errors.push("يرجى تحديد تاريخ الموعد.");
  } else if (date < visitDateInput.min) {
    errors.push("لا يمكن اختيار تاريخ سابق لتاريخ اليوم.");
  }

  if (!timeSlot) {
    errors.push("يرجى اختيار الفترة الزمنية المناسبة.");
  }

  if (visitType === "home") {
    if (area.length < 2) {
      errors.push("يرجى كتابة المنطقة أو الحي للزيارة المنزلية.");
    }
    if (address.length < 8) {
      errors.push("يرجى كتابة العنوان بالتفصيل (الشارع، رقم العقار، الدور).");
    }
  }

  if (errors.length > 0) {
    showErrors(errors);
    return;
  }

  const testsSubtotal = tests.reduce((sum, t) => sum + t.price, 0);
  const visitFee = visitType === "home" ? HOME_VISIT_FEE : 0;
  const total = testsSubtotal + visitFee;

  // تجهيز نتائج التحاليل لهذا الحجز لعرضها في صفحة استلام النتائج
  const generatedResults = tests.map((t) => {
    const ref = TEST_RESULTS_DATA[t.id] || {
      value: "سلبي",
      unit: "-",
      range: "سلبي",
      status: "طبيعي"
    };
    return {
      testName: t.name,
      value: ref.value,
      unit: ref.unit,
      range: ref.range,
      status: ref.status
    };
  });

  const newBooking = {
    code: generateBookingCode(),
    createdAt: new Date().toLocaleDateString("ar-EG"),
    patient,
    tests,
    visitType,
    visitTypeLabel: visitType === "home" ? "زيارة منزلية" : "زيارة المعمل",
    location: visitType === "home" ? `${area} - ${address}` : branch,
    date,
    timeSlot,
    paymentMethod,
    visitFee,
    total,
    results: generatedResults
  };

  const bookings = getBookings();
  bookings.unshift(newBooking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

  errorBox.classList.remove("show");
  successBox.textContent = `تم تأكيد الحجز بنجاح. احتفظ بكود الحجز (${newBooking.code}) لاستلام النتيجة.`;
  successBox.classList.add("show");

  showConfirmation(newBooking);
  renderRecentBookings();
});

visitTypeRadios.forEach((radio) => {
  radio.addEventListener("change", toggleVisitSections);
});

setMinimumDate();
toggleVisitSections();
renderRecentBookings();