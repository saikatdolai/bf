const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

document.querySelectorAll(".main-nav a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

// Prescription upload: client-side preview of the selected filename only.
const fileInput = document.getElementById("prescriptionFile");
const uploadZone = document.getElementById("uploadZone");
const fileName = document.getElementById("fileName");

function showSelectedFile(file) {
  if (!file) {
    fileName.textContent = "No file selected";
    return;
  }
  const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (!allowed.includes(file.type)) {
    alert("Please choose a JPG, PNG, WEBP or PDF file.");
    fileInput.value = "";
    fileName.textContent = "No file selected";
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    alert("File size must be 10 MB or less.");
    fileInput.value = "";
    fileName.textContent = "No file selected";
    return;
  }
  fileName.textContent = "Selected: " + file.name;
}
fileInput.addEventListener("change", () => showSelectedFile(fileInput.files[0]));
["dragenter", "dragover"].forEach(eventName => uploadZone.addEventListener(eventName, e => {
  e.preventDefault(); uploadZone.classList.add("dragover");
}));
["dragleave", "drop"].forEach(eventName => uploadZone.addEventListener(eventName, e => {
  e.preventDefault(); uploadZone.classList.remove("dragover");
}));
uploadZone.addEventListener("drop", e => {
  const file = e.dataTransfer.files[0];
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
  showSelectedFile(file);
});

const prescriptionForm = document.getElementById("prescriptionForm");
const prescriptionSuccess = document.getElementById("prescriptionSuccess");
prescriptionForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!prescriptionForm.reportValidity()) return;
  if (!fileInput.files.length) {
    alert("Please upload your prescription first.");
    return;
  }
  const preferred = new FormData(prescriptionForm).get("communication");
  document.getElementById("successMeta").textContent = "Preferred contact: " + preferred;
  prescriptionForm.hidden = true;
  prescriptionSuccess.hidden = false;
});
document.getElementById("newPrescription").addEventListener("click", () => {
  prescriptionForm.reset();
  fileName.textContent = "No file selected";
  prescriptionSuccess.hidden = true;
  prescriptionForm.hidden = false;
});

// Appointment request modal.
const bookingModal = document.getElementById("bookingModal");
const bookingForm = document.getElementById("bookingForm");
const bookingSuccess = document.getElementById("bookingSuccess");
const appointmentDate = document.getElementById("appointmentDate");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
appointmentDate.min = localToday;

document.querySelectorAll(".book-doctor").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById("selectedDoctor").value = button.dataset.doctor;
    document.getElementById("modalDoctor").textContent =
      `${button.dataset.doctor} · ${button.dataset.specialty} · ${button.dataset.fee}`;
    bookingForm.hidden = false;
    bookingSuccess.hidden = true;
    bookingModal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("patientName").focus();
  });
});
function closeBookingModal() {
  bookingModal.hidden = true;
  document.body.style.overflow = "";
}
document.getElementById("modalClose").addEventListener("click", closeBookingModal);
document.getElementById("bookingDone").addEventListener("click", closeBookingModal);
bookingModal.addEventListener("click", e => {
  if (e.target === bookingModal) closeBookingModal();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !bookingModal.hidden) closeBookingModal();
});
bookingForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!bookingForm.reportValidity()) return;
  bookingForm.hidden = true;
  bookingSuccess.hidden = false;
});

// Contact form demo feedback.
document.getElementById("contactForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!e.currentTarget.reportValidity()) return;
  document.getElementById("contactFeedback").textContent =
    "Thank you! Your message is ready for the clinic team (demo only).";
  e.currentTarget.reset();
});

// Highlight the current navigation section as it enters view.
const observedSections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id));
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  observedSections.forEach(section => observer.observe(section));
}
