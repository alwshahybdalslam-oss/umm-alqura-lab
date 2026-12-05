const PATIENT_KEY = "ummAlqura_patient";
const SELECTED_TESTS_KEY = "ummAlqura_selectedTests";

const TESTS_CATALOG = [
  {
    id: "cbc",
    name: "صورة دم كاملة (CBC)",
    category: "تحاليل الدم",
    price: 180,
    fasting: "لا يشترط صيام",
    duration: "النتيجة خلال 4 ساعات",
    description: "فحص شامل لكرات الدم الحمراء والبيضاء والهيموجلوبين والصفائح الدموية."
  },
  {
    id: "fbs",
    name: "سكر صائم (Fasting Blood Sugar)",
    category: "السكر والدهون",
    price: 70,
    fasting: "صيام 8 ساعات",
    duration: "النتيجة خلال ساعتين",
    description: "قياس مستوى الجلوكوز في الدم بعد الصيام لتشخيص أو متابعة السكر."
  },
  {
    id: "hba1c",
    name: "سكر تراكمي (HbA1c)",
    category: "السكر والدهون",
    price: 220,
    fasting: "لا يشترط صيام",
    duration: "النتيجة خلال 6 ساعات",
    description: "يقيس متوسط نسبة السكر في الدم خلال آخر 3 أشهر."
  },
  {
    id: "lipid",
    name: "دهون وكوليسترول (Lipid Profile)",
    category: "السكر والدهون",
    price: 260,
    fasting: "صيام 12 ساعة",
    duration: "النتيجة خلال 6 ساعات",
    description: "يشمل الكوليسترول الكلي والنافع والضار والدهون الثلاثية."
  },
  {
    id: "liver",
    name: "وظائف كبد كاملة (Liver Function)",
    category: "وظائف الأعضاء",
    price: 240,
    fasting: "لا يشترط صيام",
    duration: "النتيجة خلال 6 ساعات",
    description: "قياس إنزيمات الكبد والصفراء والألبومين للاطمئنان على صحة الكبد."
  },
  {
    id: "kidney",
    name: "وظائف كلى (Kidney Function)",
    category: "وظائف الأعضاء",
    price: 190,
    fasting: "لا يشترط صيام",
    duration: "النتيجة خلال 6 ساعات",
    description: "فحص الكرياتينين واليوريا وحمض البوليك لتقييم كفاءة الكلى."
  },
  {
    id: "tsh",
    name: "وظائف الغدة الدرقية (TSH)",
    category: "الهرمونات والفيتامينات",
    price: 210,
    fasting: "لا يشترط صيام",
    duration: "النتيجة خلال 24 ساعة",
    description: "قياس هرمون الغدة الدرقية للكشف عن الكسل أو النشاط الزائد."
  },
  {
    id: "vitd",
    name: "فيتامين د (Vitamin D)",
    category: "الهرمونات والفيتامينات",
    price: 480,
    fasting: "لا يشترط صيام",
    duration: "النتيجة خلال 24 ساعة",
    description: "قياس نسبة فيتامين د المسؤولة عن صحة العظام والمناعة."
  }
];

const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const testsContainer = document.querySelector("#testsContainer");
const resultsCount = document.querySelector("#resultsCount");
const patientBox = document.querySelector("#patientBox");
const selectedTestsList = document.querySelector("#selectedTestsList");
const selectedSummary = document.querySelector("#selectedSummary");
const goBookingBtn = document.querySelector("#goBookingBtn");
const clearTestsBtn = document.querySelector("#clearTestsBtn");

function getSelectedTests() {
  const raw = localStorage.getItem(SELECTED_TESTS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveSelectedTests(list) {
  localStorage.setItem(SELECTED_TESTS_KEY, JSON.stringify(list));
}

function renderPatientBox() {
  patientBox.textContent = "";
  const raw = localStorage.getItem(PATIENT_KEY);
  const patient = raw ? JSON.parse(raw) : null;

  if (!patient) {
    const msg = document.createElement("p");
    msg.className = "muted-text";
    msg.textContent = "لم يتم تسجيل بيانات مريض بعد. يمكنك التصفح الآن أو تسجيل بياناتك أولاً.";
    const link = document.createElement("a");
    link.href = "index.html";
    link.className = "btn btn-outline btn-block";
    link.style.marginTop = "10px";
    link.textContent = "العودة لتسجيل بيانات المريض";
    patientBox.appendChild(msg);
    patientBox.appendChild(link);
    return;
  }

  const box = document.createElement("div");
  box.className = "summary-box";

  const p1 = document.createElement("p");
  p1.textContent = `المريض: ${patient.fullName}`;
  const p2 = document.createElement("p");
  p2.textContent = `الموبايل: ${patient.phone}`;

  box.appendChild(p1);
  box.appendChild(p2);
  patientBox.appendChild(box);
}

function renderCatalog() {
  const term = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const selectedIds = getSelectedTests().map((t) => t.id);

  const filtered = TESTS_CATALOG.filter((test) => {
    const matchesCategory = category === "all" || test.category === category;
    const matchesSearch =
      test.name.toLowerCase().includes(term) ||
      test.description.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  resultsCount.textContent = `عدد التحاليل المعروضة: ${filtered.length}`;
  testsContainer.textContent = "";

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted-text";
    empty.textContent = "لا توجد تحاليل مطابقة لبحثك.";
    testsContainer.appendChild(empty);
    return;
  }

  filtered.forEach((test) => {
    const isAdded = selectedIds.includes(test.id);

    const card = document.createElement("article");
    card.className = "test-item";

    const header = document.createElement("div");
    header.className = "test-header";

    const title = document.createElement("h3");
    title.textContent = test.name;

    const price = document.createElement("span");
    price.className = "test-price";
    price.textContent = `${test.price} ج.م`;

    header.appendChild(title);
    header.appendChild(price);

    const desc = document.createElement("p");
    desc.className = "muted-text";
    desc.textContent = test.description;

    const meta = document.createElement("div");
    meta.className = "form-actions";

    const catBadge = document.createElement("span");
    catBadge.className = "badge";
    catBadge.textContent = test.category;

    const fastingBadge = document.createElement("span");
    fastingBadge.className = "badge";
    fastingBadge.textContent = test.fasting;

    meta.appendChild(catBadge);
    meta.appendChild(fastingBadge);

    const duration = document.createElement("p");
    duration.className = "muted-text";
    duration.textContent = test.duration;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.toggleId = test.id;
    btn.className = isAdded ? "btn btn-secondary btn-block" : "btn btn-primary btn-block";
    btn.textContent = isAdded ? "إزالة من القائمة" : "إضافة للتحاليل المختارة";

    card.appendChild(header);
    card.appendChild(desc);
    card.appendChild(meta);
    card.appendChild(duration);
    card.appendChild(btn);

    testsContainer.appendChild(card);
  });
}

function renderSelectedSidebar() {
  const selected = getSelectedTests();
  selectedTestsList.textContent = "";
  selectedSummary.textContent = "";

  if (selected.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted-text";
    empty.textContent = "لم تقم باختيار أي تحاليل بعد.";
    selectedSummary.appendChild(empty);
    goBookingBtn.classList.add("hidden");
    clearTestsBtn.classList.add("hidden");
    return;
  }

  let total = 0;

  selected.forEach((test) => {
    total += test.price;

    const li = document.createElement("li");
    const row = document.createElement("div");
    row.className = "test-header";

    const info = document.createElement("span");
    info.textContent = `${test.name} (${test.price} ج.م)`;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger";
    delBtn.dataset.removeId = test.id;
    delBtn.textContent = "حذف";

    row.appendChild(info);
    row.appendChild(delBtn);
    li.appendChild(row);
    selectedTestsList.appendChild(li);
  });

  const box = document.createElement("div");
  box.className = "summary-box";
  box.style.marginTop = "12px";

  const countP = document.createElement("p");
  countP.textContent = `عدد التحاليل المختارة: ${selected.length}`;

  const totalP = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = `إجمالي التكلفة: ${total} ج.م`;
  totalP.appendChild(strong);

  box.appendChild(countP);
  box.appendChild(totalP);
  selectedSummary.appendChild(box);

  goBookingBtn.classList.remove("hidden");
  clearTestsBtn.classList.remove("hidden");
}

function toggleTest(testId) {
  const selected = getSelectedTests();
  const exists = selected.some((t) => t.id === testId);

  let updated;
  if (exists) {
    updated = selected.filter((t) => t.id !== testId);
  } else {
    const found = TESTS_CATALOG.find((t) => t.id === testId);
    if (!found) return;
    updated = [
      ...selected,
      { id: found.id, name: found.name, price: found.price, fasting: found.fasting }
    ];
  }

  saveSelectedTests(updated);
  renderCatalog();
  renderSelectedSidebar();
}

testsContainer.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-toggle-id]");
  if (!btn) return;
  toggleTest(btn.dataset.toggleId);
});

selectedTestsList.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-remove-id]");
  if (!btn) return;
  toggleTest(btn.dataset.removeId);
});

clearTestsBtn.addEventListener("click", () => {
  localStorage.removeItem(SELECTED_TESTS_KEY);
  renderCatalog();
  renderSelectedSidebar();
});

searchInput.addEventListener("input", renderCatalog);
categoryFilter.addEventListener("change", renderCatalog);

renderPatientBox();
renderCatalog();
renderSelectedSidebar();