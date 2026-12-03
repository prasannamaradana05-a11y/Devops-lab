
const STORAGE_KEY = "campusTrackStudents";

let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let selectedStudent = "";

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function showSection(id) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });
    document.getElementById(id).classList.remove("hidden");
    renderAll();
}

function createStudent(name, roll, branch, year, email) {
    return {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        name, roll, branch, year, email,
        results: Object.fromEntries(
            Array.from({ length: 8 }, (_, i) => [i + 1, []])
        )
    };
}

document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const roll = document.getElementById("rollNumber").value.trim();

    if (students.some(s => s.roll.toLowerCase() === roll.toLowerCase())) {
        alert("This roll number already exists!");
        return;
    }

    const student = createStudent(
        name,
        roll,
        document.getElementById("branch").value.trim(),
        document.getElementById("year").value.trim(),
        document.getElementById("email").value.trim()
    );

    students.push(student);
    selectedStudent = student.id;
    saveData();
    this.reset();
    alert("Student added successfully!");
    showSection("students");
});

function renderStudents() {
    const list = document.getElementById("studentList");
    const dashboard = document.getElementById("dashboardStudents");

    list.innerHTML = "";
    dashboard.innerHTML = "";

    students.forEach(student => {
        const html = `
            <div class="student-item">
                <div>
                    <strong>${escapeHTML(student.name)}</strong>
                    <p>${escapeHTML(student.roll)} | ${escapeHTML(student.branch)} | ${escapeHTML(student.year)}</p>
                    <p>${escapeHTML(student.email || "No email provided")}</p>
                </div>
                <button class="delete-btn" data-delete="${student.id}">Delete</button>
            </div>
        `;
        list.insertAdjacentHTML("beforeend", html);
        dashboard.insertAdjacentHTML("beforeend", html);
    });

    document.getElementById("totalStudents").textContent = students.length;

    const cgpas = students.map(s => calculateCGPA(s)).filter(v => v > 0);
    const average = cgpas.length
        ? cgpas.reduce((a, b) => a + b, 0) / cgpas.length : 0;

    document.getElementById("averageCGPA").textContent = average.toFixed(2);

    const select = document.getElementById("studentSelect");
    const previous = selectedStudent;
    select.innerHTML = '<option value="">Select Student</option>';

    students.forEach(s => {
        const option = document.createElement("option");
        option.value = s.id;
        option.textContent = `${s.name} (${s.roll})`;
        select.appendChild(option);
    });

    if (students.some(s => s.id === previous)) {
        select.value = previous;
    } else {
        selectedStudent = "";
        select.value = "";
    }
}

function getGrade(point) {
    if (point >= 10) return "O";
    if (point >= 9) return "A+";
    if (point >= 8) return "A";
    if (point >= 7) return "B+";
    if (point >= 6) return "B";
    if (point >= 5) return "C";
    if (point >= 4) return "P";
    return "F";
}

function calculateSGPA(subjects) {
    const credits = subjects.reduce((sum, s) => sum + s.credits, 0);
    if (!credits) return 0;

    return subjects.reduce(
        (sum, s) => sum + s.credits * s.point, 0
    ) / credits;
}

function calculateCGPA(student) {
    const all = Object.values(student.results).flat();
    return calculateSGPA(all);
}

function displayResults() {
    const student = students.find(s => s.id === selectedStudent);
    const table = document.getElementById("resultTable");

    table.innerHTML = "";

    if (!student) {
        table.innerHTML = '<tr><td colspan="7">Please select a student.</td></tr>';
        document.getElementById("sgpa").textContent = "0.00";
        document.getElementById("cgpa").textContent = "0.00";
        document.getElementById("backlogs").textContent = "0";
        return;
    }

    const semester = document.getElementById("semesterSelect").value;
    const subjects = student.results[semester] || [];
    const allSubjects = Object.values(student.results).flat();

    subjects.forEach((s, index) => {
        const passed = s.point >= 4;
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(s.code)}</td>
            <td>${escapeHTML(s.name)}</td>
            <td>${s.credits}</td>
            <td>${s.point}</td>
            <td>${getGrade(s.point)}</td>
            <td>${passed ? "PASS" : "FAIL"}</td>
            <td><button class="delete-btn" data-subject="${index}">Remove</button></td>
        `;
        table.appendChild(row);
    });

    if (!subjects.length) {
        table.innerHTML = '<tr><td colspan="7">No results for this semester.</td></tr>';
    }

    document.getElementById("sgpa").textContent = calculateSGPA(subjects).toFixed(2);
    document.getElementById("cgpa").textContent = calculateCGPA(student).toFixed(2);
    document.getElementById("backlogs").textContent =
        allSubjects.filter(s => s.point < 4).length;
}

document.getElementById("studentSelect").addEventListener("change", function() {
    selectedStudent = this.value;
    displayResults();
});

document.getElementById("semesterSelect").addEventListener("change", displayResults);

document.getElementById("subjectForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const student = students.find(s => s.id === selectedStudent);

    if (!student) {
        alert("Please select a student first.");
        return;
    }

    const semester = document.getElementById("semesterSelect").value;
    const code = document.getElementById("subjectCode").value.trim();
    const name = document.getElementById("subjectName").value.trim();
    const credits = Number(document.getElementById("credits").value);
    const point = Number(document.getElementById("gradePoint").value);

    if (!code || !name || !Number.isInteger(credits) ||
        credits < 1 || credits > 10 ||
        !Number.isInteger(point) || point < 0 || point > 10) {
        alert("Enter valid subject details.");
        return;
    }

    if (student.results[semester].some(s => s.code.toLowerCase() === code.toLowerCase())) {
        alert("Subject code already exists in this semester.");
        return;
    }

    student.results[semester].push({ code, name, credits, point });
    saveData();
    this.reset();
    displayResults();
    renderStudents();
    alert("Result added successfully!");
});

document.addEventListener("click", function(e) {
    const deleteId = e.target.dataset.delete;

    if (deleteId) {
        if (confirm("Delete this student and all their results?")) {
            students = students.filter(s => s.id !== deleteId);
            if (selectedStudent === deleteId) selectedStudent = "";
            saveData();
            renderAll();
        }
    }

    const subjectIndex = e.target.dataset.subject;

    if (subjectIndex !== undefined) {
        const student = students.find(s => s.id === selectedStudent);
        if (!student) return;

        const semester = document.getElementById("semesterSelect").value;

        if (confirm("Remove this subject result?")) {
            student.results[semester].splice(Number(subjectIndex), 1);
            saveData();
            displayResults();
            renderStudents();
        }
    }
});

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    })[char]);
}

function renderAll() {
    renderStudents();
    displayResults();
}

renderAll();
