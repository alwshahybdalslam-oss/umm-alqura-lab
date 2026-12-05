const PATIENT_KEY = "ummAlqura_patient";

const form = document.querySelector("#patientForm");
const errorBox = document.querySelector("#errorBox");
const successBox = document.querySelector("#successBox");
const summaryContainer = document.querySelector("#patientSummary");
const nextStepBtn = document.querySelector("#nextStepBtn");
const clearBtn = document.querySelector("#clearBtn");

function getSavedPatient() {
  const raw = localStorage.getItem(PATIENT_KEY);
  return raw ? JSON.parse(raw) : null;
}

function renderPatientSummary(patient) {
  summaryContainer.textContent = "";

  if (!patient) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "muted-text";
    emptyMsg.textContent = "لم يتم تسجيل بيانات مريض بعد.";
    summaryContainer.appendChild(emptyMsg);
    nextStepBtn.classList.add("hidden");
    return;
  }

  const box = document.createElement("div");
  box.className = "summary-box";

  const lines = [
    `الاسم: ${patient.fullName}`,
    `رقم الموبايل: ${patient.phone}`,
    `السن: ${patient.age} سنة | النوع: ${patient.gender}`,
    `فصيلة الدم: ${patient.bloodType}`,
    `الأعراض: ${patient.symptoms.length > 0 ? patient.symptoms.join("، ") : "لا توجد أعراض محددة"}`
  ];

  if (patient.notes) {
    lines.push(`ملاحظات: ${patient.notes}`);
  }

  lines.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    box.appendChild(p);
  });

  summaryContainer.appendChild(box);
  nextStepBtn.classList.remove("hidden");
}

function fillFormFromStorage() {
  const patient = getSavedPatient();
  renderPatientSummary(patient);

  if (!patient) return;

  form.fullName.value = patient.fullName;
  form.phone.value = patient.phone;
  form.age.value = patient.age;
  form.bloodType.value = patient.bloodType;
  form.notes.value = patient.notes;

  const genderRadio = form.querySelector(`input[name="gender"][value="${patient.gender}"]`);
  if (genderRadio) genderRadio.checked = true;

  form.querySelectorAll('input[name="symptoms"]').forEach((checkbox) => {
    checkbox.checked = patient.symptoms.includes(checkbox.value);
  });
}

function showErrors(errors) {
  errorBox.textContent = "";
  successBox.classList.remove("show");

  const title = document.createElement("strong");
  title.textContent = "يرجى تصحيح الأخطاء التالية:";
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

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const fullName = form.fullName.value.trim();
  const phone = form.phone.value.trim();
  const age = Number(form.age.value);
  const bloodType = form.bloodType.value;
  const genderEl = form.querySelector('input[name="gender"]:checked');
  const notes = form.notes.value.trim();

  const symptoms = Array.from(form.querySelectorAll('input[name="symptoms"]:checked'))
    .map((cb) => cb.value);

  const errors = [];

  if (fullName.length < 3) {
    errors.push("الاسم بالكامل يجب أن يكون 3 حروف على الأقل.");
  }

  if (!/^01\d{9}$/.test(phone)) {
    errors.push("رقم الموبايل يجب أن يكون 11 رقماً ويبدأ بـ 01.");
  }

  if (!Number.isInteger(age) || age < 1 || age > 120) {
    errors.push("يرجى إدخال سن صحيح بين 1 و 120.");
  }

  if (!genderEl) {
    errors.push("يرجى اختيار النوع (ذكر أو أنثى).");
  }

  if (errors.length > 0) {
    showErrors(errors);
    return;
  }

  const patientData = {
    fullName,
    phone,
    age,
    gender: genderEl.value,
    bloodType,
    symptoms,
    notes
  };

  localStorage.setItem(PATIENT_KEY, JSON.stringify(patientData));

  errorBox.classList.remove("show");
  successBox.textContent = "تم حفظ بيانات المريض بنجاح. يمكنك الآن الانتقال لصفحة دليل التحاليل.";
  successBox.classList.add("show");

  renderPatientSummary(patientData);
});

clearBtn.addEventListener("click", () => {
  localStorage.removeItem(PATIENT_KEY);
  form.reset();
  errorBox.classList.remove("show");
  successBox.classList.remove("show");
  renderPatientSummary(null);
});

fillFormFromStorage();