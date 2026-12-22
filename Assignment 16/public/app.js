const API = "";
const TOKEN_KEY = "campusflowToken";
const ALLOWED_TYPES = ["image/jpeg", "image/png"];
const MAX_SIZE = 2 * 1024 * 1024;
const $ = id => document.getElementById(id);

const authScreen = $("authScreen");
const appScreen = $("appScreen");
const loginForm = $("loginForm");
const registerForm = $("registerForm");
const forgotForm = $("forgotForm");
const resetForm = $("resetForm");
const toast = $("toast");

let currentStudent = null;
let studentsCache = [];
let pendingFile = null;
let toastTimer;
let sessionInterval;

/* Helpers */
function showToast(message, isError = false) {
  toast.textContent = message;
  toast.className = `toast show${isError ? " error" : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.className = "toast"), 3500);
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function initials(name = "Student") {
  return String(name || "Student").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function daysSince(value) {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return 0;
  return Math.max(0, Math.floor((Date.now() - time) / 86400000));
}

function formatSize(bytes) {
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
}

function confirmDialog(title, text, okLabel = "Confirm") {
  return new Promise(resolve => {
    const modal = $("confirmModal");
    const okBtn = $("confirmOk");
    const cancelBtn = $("confirmCancel");
    $("confirmTitle").textContent = title;
    $("confirmText").textContent = text;
    okBtn.textContent = okLabel;
    modal.classList.remove("hidden");
    okBtn.focus();

    function close(result) {
      modal.classList.add("hidden");
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      modal.removeEventListener("click", onBackdrop);
      document.removeEventListener("keydown", onKey);
      resolve(result);
    }
    const onOk = () => close(true);
    const onCancel = () => close(false);
    const onBackdrop = event => { if (event.target === modal) close(false); };
    const onKey = event => { if (event.key === "Escape") close(false); };

    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
    modal.addEventListener("click", onBackdrop);
    document.addEventListener("keydown", onKey);
  });
}

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) signOut(false);
    throw new Error(data.message || "Something went wrong. Please try again.");
  }
  return data;
}

/* Session timer */
function getTokenExpiry() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.exp ? payload.exp * 1000 : null;
  } catch (error) {
    return null;
  }
}

function startSessionTimer() {
  clearInterval(sessionInterval);
  const tick = () => {
    const expiry = getTokenExpiry();
    if (!expiry) return;
    const left = expiry - Date.now();
    if (left <= 0) {
      signOut(false);
      showToast("Your session expired. Please sign in again.", true);
      return;
    }
    const minutes = Math.floor(left / 60000);
    const seconds = Math.floor((left % 60000) / 1000);
    $("sessionTimer").textContent = `${minutes}:${String(seconds).padStart(2, "0")}`;
    $("sessionStat").textContent = minutes > 0 ? `${minutes} min` : `${seconds} sec`;
    $("sessionChip").classList.toggle("warning", left < 2 * 60000);
  };
  tick();
  sessionInterval = setInterval(tick, 1000);
}

/* Auth */
function setAuthMode(mode) {
  const isRegister = mode === "register";
  loginForm.classList.toggle("hidden", isRegister);
  registerForm.classList.toggle("hidden", !isRegister);
  forgotForm.classList.add("hidden");
  resetForm.classList.add("hidden");
  $("switchLogin").classList.toggle("hidden", isRegister);
  $("switchRegister").classList.toggle("hidden", !isRegister);
  $("authTitle").textContent = isRegister ? "Create your account" : "Welcome back";
  $("authSubtitle").textContent = isRegister ? "A few details and you’ll be ready to go." : "Enter your details to access your account.";
  $("authKicker").textContent = isRegister ? "START YOUR JOURNEY" : "YOUR CAMPUS, CONNECTED";
}

$("showRegister").addEventListener("click", () => setAuthMode("register"));
$("showLogin").addEventListener("click", () => setAuthMode("login"));
$("showForgot").addEventListener("click", () => {
  loginForm.classList.add("hidden"); registerForm.classList.add("hidden");
  forgotForm.classList.remove("hidden"); resetForm.classList.add("hidden");
  $("switchLogin").classList.add("hidden"); $("switchRegister").classList.add("hidden");
  $("authTitle").textContent = "Forgot password";
  $("authSubtitle").textContent = "Enter your registered email to receive a reset link.";
});
$("backToLogin").addEventListener("click", () => setAuthMode("login"));
$("resetBackLogin").addEventListener("click", () => setAuthMode("login"));
document.querySelectorAll("[data-toggle]").forEach(button => {
  button.addEventListener("click", () => {
    const input = $(button.dataset.toggle);
    input.type = input.type === "password" ? "text" : "password";
    button.textContent = input.type === "password" ? "Show" : "Hide";
  });
});

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = loginForm.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "Signing in...";
  try {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: $("loginEmail").value.trim(),
        password: $("loginPassword").value
      })
    });
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    currentStudent = data.student;
    loginForm.reset();
    await openApp();
    showToast("Welcome back, " + currentStudent.name.split(" ")[0] + "!");
  } catch (error) {
    showToast(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "Sign in";
  }
});

registerForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = registerForm.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "Creating account...";
  try {
    const formData = new FormData();
    formData.append("name", $("registerName").value.trim());
    formData.append("email", $("registerEmail").value.trim());
    formData.append("course", $("registerCourse").value.trim());
    formData.append("password", $("registerPassword").value);
    formData.append("profileImage", $("registerImage").files[0]);
    const data = await apiRequest("/api/auth/register", { method: "POST", body: formData });
    registerForm.reset();
    setAuthMode("login");
    $("loginEmail").value = data.student.email;
    showToast(data.emailSent ? "Account created. Check your email to verify it." : "Account created, but verification email could not be sent. Check SMTP settings.", !data.emailSent);
  } catch (error) {
    showToast(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "Create account";
  }
});

forgotForm.addEventListener("submit", async event => {
  event.preventDefault();
  try {
    const data = await apiRequest("/api/auth/forgot-password", {
      method: "POST", body: JSON.stringify({ email: $("forgotEmail").value.trim() })
    });
    showToast(data.message);
  } catch (error) { showToast(error.message, true); }
});


resetForm.addEventListener("submit", async event => {
  event.preventDefault();

  const token = $("resetToken").value.trim();
  const newPassword = $("newPassword").value;
  const confirmPassword = $("confirmPassword").value;

  if (newPassword !== confirmPassword) {
    showToast("Passwords do not match!", true);
    return;
  }

  if (newPassword.length < 8) {
    showToast("Password must be at least 8 characters.", true);
    return;
  }

  try {
    const data = await apiRequest(`/api/auth/reset-password/${encodeURIComponent(token)}`, {
      method: "POST",
      body: JSON.stringify({ newPassword })
    });

    resetForm.reset();
    setAuthMode("login");
    showToast(data.message);
  } catch (error) {
    showToast(error.message, true);
  }
});

const resetTokenFromUrl = new URLSearchParams(window.location.search).get("resetToken");
if (resetTokenFromUrl) {
  loginForm.classList.add("hidden"); registerForm.classList.add("hidden"); forgotForm.classList.add("hidden");
  resetForm.classList.remove("hidden");
  $("switchLogin").classList.add("hidden"); $("switchRegister").classList.add("hidden");
  $("resetToken").value = resetTokenFromUrl;
  $("authTitle").textContent = "Reset password";
  $("authSubtitle").textContent = "Choose a new password for your account.";
}

function signOut(showMessage = true) {
  localStorage.removeItem(TOKEN_KEY);
  clearInterval(sessionInterval);
  currentStudent = null;
  studentsCache = [];
  resetPendingUpload();
  closeEditForm();
  closeMenu();
  appScreen.classList.add("hidden");
  authScreen.classList.remove("hidden");
  setAuthMode("login");
  if (showMessage) showToast("You have signed out.");
}
$("logoutBtn").addEventListener("click", () => signOut());

/* ================= Rendering ================= */
function setAvatar(element, student) {
  const imageUrl = student.profileImage;
  element.textContent = initials(student.name);
  element.style.backgroundImage = "none";
  element.classList.remove("has-image");
  element.dataset.src = imageUrl || "";
  if (!imageUrl) return;

  const img = new Image();
  img.onload = () => {
    if (element.dataset.src !== imageUrl) return; // purani image nayi ko overwrite na kare
    element.style.backgroundImage = `url("${imageUrl}")`;
    element.classList.add("has-image");
  };
  img.onerror = () => {
    element.style.backgroundImage = "none";
    element.classList.remove("has-image");
  };
  img.src = imageUrl;
}

function getChecklist(student) {
  return [
    { label: "Create your account", done: true },
    { label: "Add your full name (first and last)", done: String(student.name || "").trim().split(/\s+/).length >= 2, action: "edit" },
    { label: "Add your course / program", done: Boolean(student.course && student.course.trim()), action: "edit" },
    { label: "Upload a profile photo", done: Boolean(student.profileImage), action: "photo" }
  ];
}

function renderChecklist(items) {
  $("checklist").innerHTML = items.map(item => `
    <li class="${item.done ? "done" : ""}">
      <span class="check-icon">${item.done ? "✓" : ""}</span>
      <span class="item-text">${escapeHtml(item.label)}</span>
      ${item.done ? "" : `<button type="button" class="text-action" data-go="profile" data-after="${item.action}">Fix →</button>`}
    </li>`).join("");
}

function renderStudent() {
  const student = currentStudent;
  if (!student) return;
  const firstName = (student.name || "Student").split(" ")[0];
  const roleLabel = student.role === "admin" ? "Administrator" : "Student";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  $("welcomeTitle").textContent = `${greeting}, ${firstName}`;
  $("todayDate").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  $("courseStat").textContent = student.course || "Not specified";

  const days = daysSince(student.createdAt);
  $("memberDays").textContent = days === 0 ? "Today" : `${days} day${days === 1 ? "" : "s"}`;
  $("memberSince").textContent = `Joined ${formatDate(student.createdAt)}`;

  const items = getChecklist(student);
  const done = items.filter(item => item.done).length;
  const percent = Math.round((done / items.length) * 100);
  const remaining = items.length - done;
  $("completionValue").textContent = `${percent}%`;
  $("completionBar").style.width = `${percent}%`;
  $("completionHint").textContent = remaining === 0 ? "Your profile is complete" : `${remaining} step${remaining === 1 ? "" : "s"} remaining`;
  renderChecklist(items);

  $("summaryName").textContent = student.name;
  $("summaryEmail").textContent = student.email;
  $("summaryCourse").textContent = student.course || "—";
  $("summaryRole").textContent = roleLabel;
  $("sideName").textContent = student.name;
  $("sideRole").textContent = roleLabel;

  $("profileDisplayName").textContent = student.name;
  $("profileDisplayEmail").textContent = student.email;
  $("detailName").textContent = student.name;
  $("detailEmail").textContent = student.email;
  $("detailCourse").textContent = student.course || "—";
  $("detailRole").textContent = roleLabel;
  $("detailJoined").textContent = formatDate(student.createdAt);

  $("removePhotoBtn").classList.toggle("hidden", !student.profileImage);
  $("uploadLabel").textContent = student.profileImage ? "Change photo" : "Upload photo";

  ["topAvatar", "sideAvatar", "summaryAvatar", "profileAvatar"].forEach(id => setAvatar($(id), student));
}

async function openApp() {
  const result = await apiRequest("/api/student/profile");
  currentStudent = result.student;
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  const isAdmin = currentStudent.role === "admin";
  document.querySelectorAll(".admin-only").forEach(item => item.classList.toggle("hidden", !isAdmin));
  renderStudent();
  showView("overview");
  startSessionTimer();
}

/* ================= Navigation ================= */
const viewLabels = { overview: "Overview", profile: "My profile", students: "Students" };

function showView(viewName) {
  if (!viewLabels[viewName]) return;
  if (viewName === "students" && (!currentStudent || currentStudent.role !== "admin")) return;
  document.querySelectorAll(".view").forEach(view => view.classList.add("hidden"));
  $(`${viewName}View`).classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.view === viewName));
  $("breadcrumbCurrent").textContent = viewLabels[viewName];
  closeMenu();
  if (viewName === "students") loadStudents();
}

function openMenu() {
  $("sidebar").classList.add("menu-open");
  $("sidebarBackdrop").classList.add("show");
}
function closeMenu() {
  $("sidebar").classList.remove("menu-open");
  $("sidebarBackdrop").classList.remove("show");
}

document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => showView(link.dataset.view)));
$("menuBtn").addEventListener("click", () => ($("sidebar").classList.contains("menu-open") ? closeMenu() : openMenu()));
$("sidebarBackdrop").addEventListener("click", closeMenu);
$("topAvatar").addEventListener("click", () => showView("profile"));

document.addEventListener("click", event => {
  const goButton = event.target.closest("[data-go]");
  if (!goButton) return;
  showView(goButton.dataset.go);
  if (goButton.dataset.after === "edit") openEditForm();
  if (goButton.dataset.after === "photo") $("profileImageInput").click();
});

/* ================= Profile photo ================= */
function resetPendingUpload() {
  pendingFile = null;
  $("previewBox").classList.add("hidden");
  $("previewImg").removeAttribute("src");
  $("profileImageInput").value = "";
}

$("profileImageInput").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!ALLOWED_TYPES.includes(file.type)) {
    showToast("Please choose a JPG or PNG image.", true);
    resetPendingUpload();
    return;
  }
  if (file.size > MAX_SIZE) {
    showToast("Image must not exceed 2 MB.", true);
    resetPendingUpload();
    return;
  }
  pendingFile = file;
  const reader = new FileReader();
  reader.onload = () => {
    $("previewImg").src = reader.result;
    $("previewMeta").textContent = `${file.name} · ${formatSize(file.size)}`;
    $("previewBox").classList.remove("hidden");
    $("uploadStatus").textContent = "Check the preview, then click Save photo.";
  };
  reader.onerror = () => {
    showToast("This file could not be read.", true);
    resetPendingUpload();
  };
  reader.readAsDataURL(file);
});

$("cancelUploadBtn").addEventListener("click", () => {
  resetPendingUpload();
  $("uploadStatus").textContent = "";
});

$("confirmUploadBtn").addEventListener("click", async () => {
  if (!pendingFile) return;
  const saveBtn = $("confirmUploadBtn");
  const cancelBtn = $("cancelUploadBtn");
  saveBtn.disabled = true;
  cancelBtn.disabled = true;
  saveBtn.textContent = "Uploading...";
  $("uploadStatus").textContent = "Uploading your photo...";

  const formData = new FormData();
  formData.append("profileImage", pendingFile);
  try {
    const data = await apiRequest("/api/student/profile-image", { method: "PATCH", body: formData });
    currentStudent.profileImage = data.profileImage;
    renderStudent();
    resetPendingUpload();
    $("uploadStatus").textContent = "Profile photo updated successfully.";
    showToast("Profile photo updated.");
  } catch (error) {
    $("uploadStatus").textContent = "";
    showToast(error.message, true);
  } finally {
    saveBtn.disabled = false;
    cancelBtn.disabled = false;
    saveBtn.textContent = "Save photo";
  }
});

$("removePhotoBtn").addEventListener("click", async () => {
  const ok = await confirmDialog("Remove profile photo?", "Your photo will be deleted and your initials will be shown instead.", "Remove photo");
  if (!ok) return;
  const button = $("removePhotoBtn");
  button.disabled = true;
  try {
    await apiRequest("/api/student/profile-image", { method: "DELETE" });
    currentStudent.profileImage = null;
    renderStudent();
    $("uploadStatus").textContent = "Profile photo removed.";
    showToast("Profile photo removed.");
  } catch (error) {
    showToast(error.message, true);
  } finally {
    button.disabled = false;
  }
});

/* Edit profile */
function openEditForm() {
  if (!currentStudent) return;
  $("editName").value = currentStudent.name || "";
  $("editEmail").value = currentStudent.email || "";
  $("editCourse").value = currentStudent.course || "";
  $("detailsRead").classList.add("hidden");
  $("editProfileForm").classList.remove("hidden");
  $("editProfileBtn").classList.add("hidden");
  $("editName").focus();
}

function closeEditForm() {
  $("editProfileForm").classList.add("hidden");
  $("detailsRead").classList.remove("hidden");
  $("editProfileBtn").classList.remove("hidden");
}

$("editProfileBtn").addEventListener("click", openEditForm);
$("cancelEditBtn").addEventListener("click", closeEditForm);

$("editProfileForm").addEventListener("submit", async event => {
  event.preventDefault();
  const name = $("editName").value.trim();
  const course = $("editCourse").value.trim();
  if (name.length < 2) return showToast("Name must be at least 2 characters.", true);
  if (!course) return showToast("Please enter your course.", true);

  const button = $("saveEditBtn");
  button.disabled = true;
  button.textContent = "Saving...";
  try {
    const data = await apiRequest("/api/student/profile", {
      method: "PATCH",
      body: JSON.stringify({ name, course })
    });
    currentStudent = { ...currentStudent, ...data.student };
    renderStudent();
    closeEditForm();
    showToast("Profile updated.");
  } catch (error) {
    showToast(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "Save changes";
  }
});

/* Admin directory */
async function loadStudents() {
  const tbody = $("studentsTable");
  tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Loading student records...</td></tr>';
  try {
    const data = await apiRequest("/api/admin/students");
    studentsCache = data.students || [];
    renderDirectoryStats();
    applyStudentFilters();
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-state">${escapeHtml(error.message)}</td></tr>`;
  }
}

function renderDirectoryStats() {
  const weekAgo = Date.now() - 7 * 86400000;
  const studentsOnly = studentsCache.filter(student => student.role !== "admin");
  const withPhoto = studentsOnly.filter(student => student.profileImage).length;
  $("studentCount").textContent = studentsOnly.length;
  $("newThisWeek").textContent = studentsOnly.filter(student => new Date(student.createdAt).getTime() >= weekAgo).length;
  $("withPhoto").textContent = studentsOnly.length ? `${Math.round((withPhoto / studentsOnly.length) * 100)}%` : "0%";
  $("withPhotoHint").textContent = `${withPhoto} of ${studentsOnly.length} students`;
}

function getFilteredStudents() {
  const query = $("studentSearch").value.toLowerCase().trim();
  const role = $("roleFilter").value;
  return studentsCache.filter(student =>
    (role === "all" || student.role === role) &&
    [student.name, student.email, student.course].some(value => String(value || "").toLowerCase().includes(query))
  );
}

function applyStudentFilters() {
  const list = getFilteredStudents();
  renderStudents(list);
  $("resultCount").textContent = `Showing ${list.length} of ${studentsCache.length} accounts`;
}

function renderStudents(list) {
  const tbody = $("studentsTable");
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No accounts match your search.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(student => {
    const isAdmin = student.role === "admin";
    const hasImage = Boolean(student.profileImage);
    const avatarStyle = hasImage ? `style="background-image:url('${escapeHtml(student.profileImage)}')"` : "";
    return `<tr>
      <td><div class="table-person"><div class="avatar avatar-table${hasImage ? " has-image" : ""}" ${avatarStyle}>${escapeHtml(initials(student.name))}</div><strong>${escapeHtml(student.name)}</strong></div></td>
      <td>${escapeHtml(student.email)}</td>
      <td>${escapeHtml(student.course || "—")}</td>
      <td><span class="role-pill${isAdmin ? " admin" : ""}">${isAdmin ? "Admin" : "Student"}</span></td>
      <td>${formatDate(student.createdAt)}</td>
      <td>${isAdmin ? '<span class="muted">—</span>' : `<button class="btn btn-danger-ghost btn-sm" data-delete="${escapeHtml(student._id)}" data-name="${escapeHtml(student.name)}">Remove</button>`}</td>
    </tr>`;
  }).join("");
}

$("studentsTable").addEventListener("click", async event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  const ok = await confirmDialog("Remove student account?", `${button.dataset.name} will lose access to CampusFlow. This cannot be undone.`, "Remove account");
  if (!ok) return;
  button.disabled = true;
  try {
    await apiRequest(`/api/admin/students/${encodeURIComponent(button.dataset.delete)}`, { method: "DELETE" });
    showToast("Student account removed.");
    await loadStudents();
  } catch (error) {
    showToast(error.message, true);
    button.disabled = false;
  }
});

$("studentSearch").addEventListener("input", applyStudentFilters);
$("roleFilter").addEventListener("change", applyStudentFilters);

function toCsvCell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = "'" + text; // Excel formula injection se bachao
  return `"${text.replace(/"/g, '""')}"`;
}

$("exportCsvBtn").addEventListener("click", () => {
  const list = getFilteredStudents();
  if (!list.length) return showToast("No records to export.", true);
  const header = ["Name", "Email", "Course", "Role", "Joined", "Profile photo"];
  const rows = list.map(student => [student.name, student.email, student.course, student.role, formatDate(student.createdAt), student.profileImage ? "Yes" : "No"]);
  const csv = [header, ...rows].map(row => row.map(toCsvCell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `campusflow-students-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Exported ${list.length} records.`);
});

/* Restore session on refresh */
(async function restoreSession() {
  const resetToken = new URLSearchParams(window.location.search).get("resetToken");

  if (resetToken) return;

  if (!localStorage.getItem(TOKEN_KEY)) return;

  try {
    await openApp();
  } catch (error) {
    signOut(false);
    showToast("Your session expired. Please sign in again.", true);
  }
})();