
const STORAGE_KEY = "btechSemesterResults";

const demoResults = {
    1: [
        { code: "MAT101", name: "Mathematics-I", credits: 4, point: 9 },
        { code: "PHY101", name: "Engineering Physics", credits: 3, point: 8 },
        { code: "CHE101", name: "Engineering Chemistry", credits: 3, point: 8 },
        { code: "CSE101", name: "Programming for Problem Solving", credits: 3, point: 10 },
        { code: "ENG101", name: "Communicative English", credits: 2, point: 9 },
        { code: "MEC101", name: "Engineering Workshop", credits: 2, point: 8 }
    ],
    2: [
        { code: "MAT102", name: "Mathematics-II", credits: 4, point: 8 },
        { code: "CSE102", name: "Data Structures", credits: 3, point: 9 },
        { code: "ECE102", name: "Basic Electrical Engineering", credits: 3, point: 7 },
        { code: "ENG102", name: "Professional Communication", credits: 2, point: 9 },
        { code: "CSE103", name: "Python Programming", credits: 3, point: 10 },
        { code: "MEC102", name: "Engineering Graphics", credits: 2, point: 8 }
    ],
    3: [
        { code: "IT201", name: "Database Management Systems", credits: 3, point: 9 },
        { code: "IT202", name: "Object Oriented Programming", credits: 3, point: 10 },
        { code: "IT203", name: "Computer Organization", credits: 3, point: 8 },
        { code: "MAT201", name: "Discrete Mathematics", credits: 4, point: 8 },
        { code: "IT204", name: "Digital Logic Design", credits: 3, point: 9 },
        { code: "IT205", name: "Data Structures Lab", credits: 1, point: 10 }
    ],
    4: [
        { code: "IT301", name: "Operating Systems", credits: 3, point: 9 },
        { code: "IT302", name: "Computer Networks", credits: 3, point: 8 },
        { code: "IT303", name: "Design and Analysis of Algorithms", credits: 4, point: 9 },
        { code: "IT304", name: "Software Engineering", credits: 3, point: 8 },
        { code: "IT305", name: "Web Technologies", credits: 3, point: 10 },
        { code: "IT306", name: "Operating Systems Lab", credits: 1, point: 9 }
    ],
    5: [
        { code: "IT401", name: "Machine Learning", credits: 3, point: 9 },
        { code: "IT402", name: "Cloud Computing", credits: 3, point: 8 },
        { code: "IT403", name: "Compiler Design", credits: 3, point: 8 },
        { code: "IT404", name: "Artificial Intelligence", credits: 3, point: 10 },
        { code: "IT405", name: "Full Stack Development", credits: 3, point: 9 }
    ],
    6: [],
    7: [],
    8: []
};

// Load saved data or use demonstration data
let results = JSON.parse(localStorage.getItem(STORAGE_KEY)) || demoResults;

const semesterSelect = document.getElementById("semesterSelect");
const resultTable = document.getElementById("resultTable");
const subjectForm = document.getElementById("subjectForm");

// Grade point to grade conversion
function getGrade(point) {
    if (point === 10) return "O";
    if (point === 9) return "A+";
    if (point === 8) return "A";
    if (point === 7) return "B+";
    if (point === 6) return "B";
    if (point === 5) return "C";
    if (point === 4) return "P";
    return "F";
}

// Calculate semester SGPA
function calculateSGPA(subjects) {
    const totalCredits = subjects.reduce(
        (sum, subject) => sum + subject.credits, 0
    );

    if (totalCredits === 0) return 0;

    const weightedPoints = subjects.reduce(
        (sum, subject) => sum + subject.credits * subject.point, 0
    );

    return weightedPoints / totalCredits;
}

// Save results in browser storage
function saveResults() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
}

// Display selected semester results
function displayResults() {
    const semester = semesterSelect.value;
    const subjects = results[semester] || [];

    resultTable.innerHTML = "";

    if (subjects.length === 0) {
        resultTable.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No results available for this semester.
                </td>
            </tr>
        `;
    }

    subjects.forEach((subject, index) => {
        const passed = subject.point >= 4;
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(subject.code)}</td>
            <td>${escapeHTML(subject.name)}</td>
            <td>${subject.credits}</td>
            <td>${subject.point}</td>
            <td><span class="grade-badge">${getGrade(subject.point)}</span></td>
            <td>
                <span class="result-badge ${passed ? "pass" : "fail"}">
                    ${passed ? "PASS" : "FAIL"}
                </span>
            </td>
            <td>
                <button class="delete-btn" data-index="${index}">
                    Remove
                </button>
            </td>
        `;

        resultTable.appendChild(row);
    });

    updateSemesterSummary(subjects);
    updateDashboard();
}

// Update selected semester summary
function updateSemesterSummary(subjects) {
    const totalCredits = subjects.reduce(
        (sum, subject) => sum + subject.credits, 0
    );

    const passed = subjects.every(subject => subject.point >= 4);

    document.getElementById("sgpa").textContent =
        subjects.length ? calculateSGPA(subjects).toFixed(2) : "0.00";

    document.getElementById("totalCredits").textContent = totalCredits;
    document.getElementById("subjectCount").textContent = subjects.length;

    document.getElementById("semesterStatus").textContent =
        subjects.length === 0 ? "Pending" : passed ? "Passed" : "Backlog";
}

// Update overall academic dashboard
function updateDashboard() {
    const allSubjects = Object.values(results).flat();

    const completedSemesters = Object.values(results).filter(
        subjects => subjects.length > 0
    ).length;

    const totalCredits = allSubjects.reduce(
        (sum, subject) => sum + subject.credits, 0
    );

    const totalWeightedPoints = allSubjects.reduce(
        (sum, subject) => sum + subject.credits * subject.point, 0
    );

    const cgpa = totalCredits ? totalWeightedPoints / totalCredits : 0;

    const passedSubjects = allSubjects.filter(
        subject => subject.point >= 4
    ).length;

    const backlogs = allSubjects.filter(
        subject => subject.point < 4
    ).length;

    document.getElementById("cgpa").textContent = cgpa.toFixed(2);

    document.getElementById("completedSemesters").textContent =
        completedSemesters + " / 8";

    document.getElementById("passedSubjects").textContent = passedSubjects;
    document.getElementById("backlogs").textContent = backlogs;
}

// Add a subject result
subjectForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const semester = semesterSelect.value;

    const code = document.getElementById("subjectCode").value.trim();
    const name = document.getElementById("subjectName").value.trim();
    const credits = Number(document.getElementById("credits").value);
    const point = Number(document.getElementById("gradePoint").value);

    if (!code || !name || credits <= 0 || credits > 10 ||
        point < 0 || point > 10 ||
        !Number.isInteger(point)) {
        alert("Please enter valid subject details and grade points.");
        return;
    }

    const duplicate = results[semester].some(
        subject => subject.code.toLowerCase() === code.toLowerCase()
    );

    if (duplicate) {
        alert("This subject code already exists in this semester.");
        return;
    }

    results[semester].push({
        code: code,
        name: name,
        credits: credits,
        point: point
    });

    saveResults();
    displayResults();
    subjectForm.reset();

    alert("Subject result added successfully!");
});

// Remove a subject
resultTable.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-btn")) {
        const index = Number(event.target.dataset.index);
        const semester = semesterSelect.value;

        if (confirm("Do you want to remove this subject result?")) {
            results[semester].splice(index, 1);
            saveResults();
            displayResults();
        }
    }
});

// Change semester
semesterSelect.addEventListener("change", displayResults);

// Escape user-entered text before inserting it into the table
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Initial dashboard display
displayResults();
