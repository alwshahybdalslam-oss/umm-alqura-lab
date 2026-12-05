const BOOKINGS_KEY = "ummAlqura_bookings";

// تقرير تجريبي جاهز للاستعلام السريع لو لم يتم عمل حجز بعد
const DEMO_BOOKING = {
  code: "UQ-2026-1001",
  createdAt: "2026/12/05",
  patient: {
    fullName: "محمود عبد الله حسن",
    phone: "01012345678",
    age: 34,
    gender: "ذكر",
    bloodType: "O+"
  },
  visitTypeLabel: "زيارة المعمل",
  location: "الفرع الرئيسي - شارع الجامعة",
  date: "2026-12-05",
  timeSlot: "صباحاً (8:00 ص - 11:00 ص)",
  total: 660,
  results: [
    {
      testName: "صورة دم كاملة (CBC)",
      value: "14.2",
      unit: "g/dL",
      range: "12.0 - 16.0",
      status: "طبيعي"
    },
    {
      testName: "سكر صائم (Fasting Blood Sugar)",
      value: "92",
      unit: "mg/dL",
      range: "70 - 100",
      status: "طبيعي"
    },
    {
      testName: "دهون وكوليسترول (Lipid Profile)",
      value: "218",
      unit: "mg/dL",
      range: "أقل من 200",
      status: "مرتفع قليلاً"
    }
  ]
};

const searchForm = document.querySelector("#resultSearchForm");
const queryInput = document.querySelector("#queryInput");
const searchErrorBox = document.querySelector("#searchErrorBox");
const reportSection = document.querySelector("#reportSection");
const reportMeta = document.querySelector("#reportMeta");
const resultsTableBody = document.querySelector("#resultsTableBody");
const doctorNoteBox = document.querySelector("#doctorNoteBox");
const printReportBtn = document.querySelector("#printReportBtn");
const savedBookingsContainer = document.querySelector("#savedBookingsContainer");

function getSavedBookings() {
  const raw = localStorage.getItem(BOOKINGS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getAllSearchableBookings() {
  return [...getSavedBookings(), DEMO_BOOKING];
}

function showError(message) {
  searchErrorBox.textContent = message;
  searchErrorBox.classList.add("show");
  reportSection.classList.add("hidden");
}

function clearError() {
  searchErrorBox.textContent = "";
  searchErrorBox.classList.remove("show");
}

function renderReport(booking) {
  clearError();
  reportMeta.textContent = "";
  resultsTableBody.textContent = "";

  const metaLines = [
    `كود التقرير: ${booking.code}`,
    `اسم المريض: ${booking.patient.fullName}`,
    `السن: ${booking.patient.age} سنة | النوع: ${booking.patient.gender} | فصيلة الدم: ${booking.patient.bloodType || "غير معروفة"}`,
    `رقم الموبايل: ${booking.patient.phone}`,
    `تاريخ سحب العينة: ${booking.date} (${booking.visitTypeLabel})`,
    `الفرع / المكان: ${booking.location}`
  ];

  metaLines.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    reportMeta.appendChild(p);
  });

  let hasAbnormal = false;

  booking.results.forEach((item) => {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.textContent = item.testName;

    const tdValue = document.createElement("td");
    const strongVal = document.createElement("strong");
    strongVal.textContent = item.value;
    tdValue.appendChild(strongVal);

    const tdUnit = document.createElement("td");
    tdUnit.textContent = item.unit;

    const tdRange = document.createElement("td");
    tdRange.textContent = item.range;

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    const isNormal = item.status === "طبيعي";
    if (!isNormal) hasAbnormal = true;

    badge.className = isNormal ? "badge badge-normal" : "badge badge-high";
    badge.textContent = item.status;
    tdStatus.appendChild(badge);

    tr.appendChild(tdName);
    tr.appendChild(tdValue);
    tr.appendChild(tdUnit);
    tr.appendChild(tdRange);
    tr.appendChild(tdStatus);

    resultsTableBody.appendChild(tr);
  });

  doctorNoteBox.textContent = hasAbnormal
    ? "ملاحظة المعمل: توجد نتائج خارج المعدل الطبيعي المعتاد. يرجى مراجعة الطبيب المعالج لتقييم الحالة وتحديد الإجراء المناسب."
    : "ملاحظة المعمل: جميع النتائج المسجلة تقع ضمن المعدلات الطبيعية. يُنصح بعرض التقرير على الطبيب المختص للمتابعة الدورية.";

  reportSection.classList.remove("hidden");
  reportSection.scrollIntoView({ behavior: "smooth" });
}

function renderSavedBookingsSidebar() {
  savedBookingsContainer.textContent = "";
  const saved = getSavedBookings();

  const ul = document.createElement("ul");
  ul.className = "info-list";

  if (saved.length > 0) {
    saved.forEach((booking) => {
      const li = document.createElement("li");
      const row = document.createElement("div");
      row.className = "test-header";

      const label = document.createElement("span");
      label.textContent = `${booking.code} — ${booking.patient.fullName}`;

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn btn-outline";
      viewBtn.style.padding = "4px 10px";
      viewBtn.style.fontSize = "0.84rem";
      viewBtn.dataset.bookingCode = booking.code;
      viewBtn.textContent = "عرض";

      row.appendChild(label);
      row.appendChild(viewBtn);
      li.appendChild(row);
      ul.appendChild(li);
    });
  } else {
    const emptyLi = document.createElement("li");
    emptyLi.className = "muted-text";
    emptyLi.textContent = "لم تقم بعمل حجز بعد. يمكنك تجربة التقرير التجريبي بالأسفل.";
    ul.appendChild(emptyLi);
  }

  // إضافة التقرير التجريبي في القائمة الجانبية لسهولة الاختبار
  const demoLi = document.createElement("li");
  const demoRow = document.createElement("div");
  demoRow.className = "test-header";

  const demoLabel = document.createElement("span");
  demoLabel.textContent = `${DEMO_BOOKING.code} (نموذج تجريبي)`;

  const demoBtn = document.createElement("button");
  demoBtn.type = "button";
  demoBtn.className = "btn btn-secondary";
  demoBtn.style.padding = "4px 10px";
  demoBtn.style.fontSize = "0.84rem";
  demoBtn.dataset.bookingCode = DEMO_BOOKING.code;
  demoBtn.textContent = "عرض";

  demoRow.appendChild(demoLabel);
  demoRow.appendChild(demoBtn);
  demoLi.appendChild(demoRow);
  ul.appendChild(demoLi);

  savedBookingsContainer.appendChild(ul);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = queryInput.value.trim().toLowerCase();

  if (!query) {
    showError("يرجى إدخال كود الحجز أو رقم الموبايل أولاً.");
    return;
  }

  const allBookings = getAllSearchableBookings();
  const match = allBookings.find(
    (b) =>
      b.code.toLowerCase() === query ||
      (b.patient && b.patient.phone === query)
  );

  if (!match) {
    showError("لم يتم العثور على نتيجة مطابقة لهذا الكود أو رقم الموبايل. تأكد من البيانات وحاول مرة أخرى.");
    return;
  }

  renderReport(match);
});

savedBookingsContainer.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-booking-code]");
  if (!btn) return;

  const code = btn.dataset.bookingCode;
  const match = getAllSearchableBookings().find((b) => b.code === code);
  if (match) {
    queryInput.value = match.code;
    renderReport(match);
  }
});

printReportBtn.addEventListener("click", () => {
  window.print();
});

renderSavedBookingsSidebar();

// عرض أحدث حجز تلقائياً إذا كان المريض قد أتم حجزاً بالفعل
const existingBookings = getSavedBookings();
if (existingBookings.length > 0) {
  queryInput.value = existingBookings[0].code;
  renderReport(existingBookings[0]);
}