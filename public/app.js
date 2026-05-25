const apiInput = document.getElementById("apiBase");
const saveApiBtn = document.getElementById("saveApi");
const apiStatus = document.getElementById("apiStatus");

let API_BASE = localStorage.getItem("apiBase") || "http://localhost:5000";
apiInput.value = API_BASE;

// ===== збереження базової адреси API =====
saveApiBtn.addEventListener("click", () => {
  API_BASE = apiInput.value.trim();
  localStorage.setItem("apiBase", API_BASE);
  apiStatus.textContent = "✅ Збережено";
  loadUsers();
  loadCourses();
});

// ===== Користувачі =====
const usersTable = document.querySelector("#usersTable tbody");
const userForm = document.getElementById("userForm");

async function loadUsers() {
  try {
    const res = await fetch(`${API_BASE}/api/users`);
    const users = await res.json();
    usersTable.innerHTML = "";
    users.forEach((u, i) => {
      const row = `
        <tr>
          <td>${i + 1}</td>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td>${u.role}</td>
          <td>${u._id}</td>
        </tr>`;
      usersTable.insertAdjacentHTML("beforeend", row);
    });
  } catch (err) {
    console.error("Помилка завантаження користувачів:", err);
  }
}

userForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const newUser = {
    name: document.getElementById("uName").value,
    email: document.getElementById("uEmail").value,
    role: document.getElementById("uRole").value,
  };
  await fetch(`${API_BASE}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newUser),
  });
  userForm.reset();
  loadUsers();
});

// ===== Курси =====
const coursesTable = document.querySelector("#coursesTable tbody");
const courseForm = document.getElementById("courseForm");

async function loadCourses() {
  try {
    const res = await fetch(`${API_BASE}/api/courses`);
    const courses = await res.json();
    coursesTable.innerHTML = "";
    courses.forEach((c, i) => {
      const row = `
        <tr>
          <td>${i + 1}</td>
          <td>${c.title}</td>
          <td>${c.description}</td>
          <td>${c.teacher ? c.teacher.name : "-"}</td>
          <td>${c.students.map(s => s.name).join(", ")}</td>
          <td>${c._id}</td>
        </tr>`;
      coursesTable.insertAdjacentHTML("beforeend", row);
    });
  } catch (err) {
    console.error("Помилка завантаження курсів:", err);
  }
}

courseForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const newCourse = {
    title: document.getElementById("cTitle").value,
    description: document.getElementById("cDesc").value,
    teacher: document.getElementById("cTeacher").value || null,
  };
  await fetch(`${API_BASE}/api/courses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newCourse),
  });
  courseForm.reset();
  loadCourses();
});

// ===== Запис на курс =====
const enrollForm = document.getElementById("enrollForm");
const logBox = document.getElementById("log");

enrollForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    courseId: document.getElementById("eCourseId").value,
    studentId: document.getElementById("eStudentId").value,
  };
  const res = await fetch(`${API_BASE}/api/enroll`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  logBox.textContent = JSON.stringify(data, null, 2);
  loadCourses();
});

// ===== Автозавантаження =====
loadUsers();
loadCourses();
