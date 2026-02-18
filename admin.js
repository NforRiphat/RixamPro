// ============ GLOBAL VARIABLES ============
let users = JSON.parse(localStorage.getItem('students')) || [];
let courses = JSON.parse(localStorage.getItem('courses')) || [];
let exams = JSON.parse(localStorage.getItem('exams')) || [];
let marks = JSON.parse(localStorage.getItem('marks')) || [];
let notes = JSON.parse(localStorage.getItem('notes')) || [];
let currentQuestions = [];

// ============ CHECK ADMIN SESSION ============
function checkAdminSession() {
    const adminSession = localStorage.getItem('adminSession');
    if (!adminSession) {
        window.location.href = 'password.html';
    }
}

// ============ LOGOUT FUNCTION ============
function logout() {
    localStorage.removeItem('adminSession');
    window.location.href = 'password.html';
}

// ============ NAVIGATION ============
function showSection(section) {
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    event.target.closest('.nav-link').classList.add('active');

    document.querySelectorAll('[id$="-section"]').forEach(sec => sec.style.display = 'none');
    document.getElementById(`${section}-section`).style.display = 'block';
    document.getElementById('pageTitle').textContent = section.charAt(0).toUpperCase() + section.slice(1);

    if (section === 'marks') loadMarks();
    if (section === 'exams') loadExams();
    if (section === 'courses') loadCourses();
    if (section === 'users') loadUsers();
    if (section === 'dashboard') loadDashboard();
    if (section === 'notes') loadNotes();
    if (section === 'answers') {
        loadExamFilter();
        loadStudentAnswers();
    }
    if (section === 'simulate') loadSimulator();
}

// ============ DASHBOARD ============
function loadDashboard() {
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalCourses').textContent = courses.length;
    document.getElementById('totalExams').textContent = exams.length;
    document.getElementById('totalSubmissions').textContent = marks.length;

    let recentExams = exams.slice(-5).map(exam => `
        <tr>
            <td>${exam.title || 'N/A'}</td>
            <td>${exam.courseName || 'N/A'}</td>
            <td>${exam.questions ? exam.questions.length : 0}</td>
            <td>${exam.duration || 0} mins</td>
            <td><span class="badge badge-info">${marks.filter(m => m.examId === exam.id).length} submissions</span></td>
            <td><span class="badge badge-success">Active</span></td>
        </tr>
    `).join('');
    document.getElementById('recentExamsBody').innerHTML = recentExams || '<tr><td colspan="6" style="text-align: center;">No exams created yet</td></tr>';
}

// ============ USERS ============
function loadUsers() {
    let usersHtml = users.map(user => `
        <tr>
            <td>${user.fullName || 'N/A'}</td>
            <td>${user.email || 'N/A'}</td>
            <td>${user.option || 'N/A'}</td>
            <td>${user.matricule || 'Not set'}</td>
            <td>${user.enrolledCourses ? user.enrolledCourses.length : 0}</td>
            <td>${user.registeredDate ? new Date(user.registeredDate).toLocaleDateString() : 'N/A'}</td>
        </tr>
    `).join('');
    document.getElementById('usersBody').innerHTML = usersHtml || '<tr><td colspan="6" style="text-align: center;">No registered users</td></tr>';
}

function addSampleStudent() {
    const sampleStudent = {
        id: Date.now(),
        fullName: "Sample Student",
        email: `student${Math.floor(Math.random() * 1000)}@example.com`,
        option: "Science",
        password: "hashed_password",
        matricule: `STU${Math.floor(Math.random() * 10000)}`,
        enrolledCourses: [],
        registeredDate: new Date().toISOString()
    };
    users.push(sampleStudent);
    localStorage.setItem('students', JSON.stringify(users));
    loadUsers();
    alert('Sample student added successfully!');
}

// ============ COURSES ============
function loadCourses() {
    let coursesHtml = courses.map(course => `
        <tr>
            <td>${course.name || 'N/A'}</td>
            <td>${course.code || 'N/A'}</td>
            <td>${course.description || 'N/A'}</td>
            <td>${course.enrolledStudents || 0}</td>
            <td>${course.exams ? course.exams.length : 0}</td>
            <td>
                <button class="btn btn-secondary" onclick="editCourse(${course.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger" onclick="deleteCourse(${course.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
    document.getElementById('coursesBody').innerHTML = coursesHtml || '<tr><td colspan="6" style="text-align: center;">No courses added</td></tr>';
}

function showAddCourseModal() {
    document.getElementById('addCourseModal').style.display = 'block';
}

function addCourse(event) {
    event.preventDefault();
    let newCourse = {
        id: courses.length + 1,
        name: document.getElementById('courseName').value,
        code: document.getElementById('courseCode').value,
        description: document.getElementById('courseDescription').value,
        enrolledStudents: 0,
        exams: []
    };
    courses.push(newCourse);
    saveToLocalStorage();
    closeModal('addCourseModal');
    event.target.reset();
    loadCourses();
    loadDashboard();
    alert('Course added successfully!');
}

function editCourse(id) {
    let course = courses.find(c => c.id === id);
    if (course) {
        document.getElementById('editCourseId').value = course.id;
        document.getElementById('editCourseName').value = course.name;
        document.getElementById('editCourseCode').value = course.code;
        document.getElementById('editCourseDescription').value = course.description || '';
        document.getElementById('editCourseModal').style.display = 'block';
    }
}

function updateCourse(event) {
    event.preventDefault();
    let id = parseInt(document.getElementById('editCourseId').value);
    let course = courses.find(c => c.id === id);
    
    if (course) {
        course.name = document.getElementById('editCourseName').value;
        course.code = document.getElementById('editCourseCode').value;
        course.description = document.getElementById('editCourseDescription').value;
        
        saveToLocalStorage();
        closeModal('editCourseModal');
        loadCourses();
        loadDashboard();
        alert('Course updated successfully!');
    }
}

function deleteCourse(id) {
    if (confirm('Are you sure you want to delete this course?')) {
        courses = courses.filter(c => c.id !== id);
        saveToLocalStorage();
        loadCourses();
        loadDashboard();
    }
}

// ============ EXAMS ============
function loadExams() {
    let examsHtml = exams.map(exam => {
        let submissions = marks.filter(m => m.examId === exam.id).length;
        return `
            <tr>
                <td>${exam.title || 'N/A'}</td>
                <td>${exam.courseName || 'N/A'}</td>
                <td>${exam.duration || 0} mins</td>
                <td>${exam.questions ? exam.questions.length : 0}</td>
                <td><span class="badge badge-info">${submissions} submissions</span></td>
                <td><span class="badge badge-success">Active</span></td>
                <td>
                    <button class="btn btn-info" onclick="viewExam(${exam.id})"><i class="fas fa-eye"></i></button>
                    <button class="btn btn-danger" onclick="deleteExam(${exam.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }).join('');
    document.getElementById('examsBody').innerHTML = examsHtml || '<tr><td colspan="7" style="text-align: center;">No exams created yet. Click "Create Exam" to add one.</td></tr>';
}

function showCreateExamModal() {
    let select = document.getElementById('examCourse');
    select.innerHTML = '<option value="">Choose a course...</option>' + 
        courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    document.getElementById('createExamModal').style.display = 'block';
}

function parseQuestions() {
    let content = document.getElementById('mcqText').value;
    let lines = content.split('\n').filter(line => line.trim() !== '');
    currentQuestions = [];
    let previewHtml = '';

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        
        if (line.includes('?') || line.length > 15) {
            let question = line;
            let options = [];
            
            for (let j = 1; j <= 4; j++) {
                if (i + j < lines.length) {
                    let optionLine = lines[i + j].trim();
                    if (optionLine.match(/^[A-D][\.\)]/) || optionLine.match(/^[A-D]\s/)) {
                        options.push(optionLine);
                    } else {
                        break;
                    }
                }
            }
            
            if (options.length === 4) {
                let questionObj = {
                    id: currentQuestions.length + 1,
                    text: question,
                    options: {
                        A: options[0].replace(/^[A-D][\.\)]\s*/, ''),
                        B: options[1].replace(/^[A-D][\.\)]\s*/, ''),
                        C: options[2].replace(/^[A-D][\.\)]\s*/, ''),
                        D: options[3].replace(/^[A-D][\.\)]\s*/, '')
                    },
                    correct: 'B'
                };
                
                currentQuestions.push(questionObj);
                
                previewHtml += `
                    <div class="question-card">
                        <span class="question-number">Question ${currentQuestions.length}</span>
                        <div class="question-text">${question}</div>
                        <div class="options-grid">
                            <div class="option-preview"><strong>A)</strong> ${questionObj.options.A}</div>
                            <div class="option-preview"><strong>B)</strong> ${questionObj.options.B}</div>
                            <div class="option-preview"><strong>C)</strong> ${questionObj.options.C}</div>
                            <div class="option-preview"><strong>D)</strong> ${questionObj.options.D}</div>
                        </div>
                        <div style="margin-top: 10px;">
                            <select class="form-control" style="width: auto;" onchange="setCorrectOption(${currentQuestions.length - 1}, this.value)">
                                <option value="A">Set A as correct</option>
                                <option value="B" selected>Set B as correct</option>
                                <option value="C">Set C as correct</option>
                                <option value="D">Set D as correct</option>
                            </select>
                        </div>
                    </div>
                `;
                
                i += 4;
            }
        }
    }

    if (currentQuestions.length === 0) {
        previewHtml = '<p style="text-align: center; color: red;">No valid questions found. Please check the format.</p>';
    }

    document.getElementById('questionsPreview').innerHTML = previewHtml + 
        `<p style="color: var(--orange-primary); font-weight: bold; margin-top: 1rem;">Total questions loaded: ${currentQuestions.length}</p>`;
}

function setCorrectOption(index, option) {
    if (currentQuestions[index]) {
        currentQuestions[index].correct = option;
        parseQuestions();
    }
}

function clearPreview() {
    document.getElementById('questionsPreview').innerHTML = '<p style="text-align: center; color: var(--text-light);">Click "Preview Questions" to see formatted MCQs</p>';
    currentQuestions = [];
}

function createExam(event) {
    event.preventDefault();
    
    if (currentQuestions.length === 0) {
        alert('Please add at least one question!');
        return;
    }

    let courseId = parseInt(document.getElementById('examCourse').value);
    let course = courses.find(c => c.id === courseId);
    
    let newExam = {
        id: exams.length + 1,
        title: document.getElementById('examTitle').value,
        courseId: courseId,
        courseName: course.name,
        duration: parseInt(document.getElementById('examDuration').value),
        totalMarks: currentQuestions.length,
        questions: currentQuestions,
        createdDate: new Date().toISOString()
    };

    exams.push(newExam);
    
    if (!course.exams) course.exams = [];
    course.exams.push(newExam.id);

    saveToLocalStorage();
    closeModal('createExamModal');
    document.getElementById('createExamForm').reset();
    document.getElementById('questionsPreview').innerHTML = '<p style="text-align: center; color: var(--text-light);">Click "Preview Questions" to see formatted MCQs</p>';
    document.getElementById('mcqText').value = '';
    currentQuestions = [];
    
    alert(`Exam created successfully with ${newExam.questions.length} questions!`);
    loadExams();
    loadDashboard();
}

function viewExam(id) {
    let exam = exams.find(e => e.id === id);
    if (exam) {
        let questionsList = exam.questions.map((q, i) => 
            `${i+1}. ${q.text}\n   A) ${q.options.A}\n   B) ${q.options.B}\n   C) ${q.options.C}\n   D) ${q.options.D}\n   Correct: ${q.correct}`
        ).join('\n\n');
        
        alert(`Exam: ${exam.title}\nCourse: ${exam.courseName}\nDuration: ${exam.duration} minutes\nQuestions: ${exam.questions.length}\n\nQuestions:\n${questionsList}`);
    }
}

function deleteExam(id) {
    if (confirm('Are you sure you want to delete this exam?')) {
        exams = exams.filter(e => e.id !== id);
        saveToLocalStorage();
        loadExams();
        loadDashboard();
    }
}

// ============ MARKS ============
function loadMarks() {
    let filter = document.getElementById('courseFilter');
    filter.innerHTML = '<option value="">All Courses</option>' + 
        courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    let marksHtml = marks.map(mark => `
        <tr>
            <td>${mark.studentName || 'N/A'}</td>
            <td>${mark.matricule || 'N/A'}</td>
            <td>${mark.courseName || 'N/A'}</td>
            <td>${mark.examTitle || 'N/A'}</td>
            <td>${mark.score}/${mark.totalMarks}</td>
            <td>${mark.percentage}%</td>
            <td><span class="badge ${mark.percentage >= 40 ? 'badge-success' : 'badge-warning'}">
                ${mark.percentage >= 40 ? 'Passed' : 'Failed'}</span></td>
        </tr>
    `).join('');
    document.getElementById('marksBody').innerHTML = marksHtml || '<tr><td colspan="7" style="text-align: center;">No submissions yet</td></tr>';
}

function filterMarks() {
    let courseId = document.getElementById('courseFilter').value;
    if (courseId) {
        let filtered = marks.filter(m => m.courseId == courseId);
        displayFilteredMarks(filtered);
    } else {
        loadMarks();
    }
}

function displayFilteredMarks(filtered) {
    let marksHtml = filtered.map(mark => `
        <tr>
            <td>${mark.studentName || 'N/A'}</td>
            <td>${mark.matricule || 'N/A'}</td>
            <td>${mark.courseName || 'N/A'}</td>
            <td>${mark.examTitle || 'N/A'}</td>
            <td>${mark.score}/${mark.totalMarks}</td>
            <td>${mark.percentage}%</td>
            <td><span class="badge ${mark.percentage >= 40 ? 'badge-success' : 'badge-warning'}">
                ${mark.percentage >= 40 ? 'Passed' : 'Failed'}</span></td>
        </tr>
    `).join('');
    document.getElementById('marksBody').innerHTML = marksHtml || '<tr><td colspan="7" style="text-align: center;">No submissions yet</td></tr>';
}

// ============ NOTES ============
function loadNotes() {
    let filter = document.getElementById('noteCourseFilter');
    filter.innerHTML = '<option value="">All Courses</option>' + 
        courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    displayNotes(notes);
}

function displayNotes(notesToShow) {
    let notesHtml = notesToShow.map(note => {
        let course = courses.find(c => c.id === note.courseId);
        return `
            <div class="note-card" data-course="${note.courseId}">
                <h3 class="note-title">${note.title}</h3>
                <div class="note-meta">
                    Course: ${course ? course.name : 'N/A'} | 
                    Uploaded: ${new Date(note.uploadDate).toLocaleDateString()}
                </div>
                <p class="note-description">${note.description}</p>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-info" onclick="downloadNote(${note.id})">
                        <i class="fas fa-download"></i> Download
                    </button>
                    <button class="btn btn-danger" onclick="deleteNote(${note.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    document.getElementById('notesGrid').innerHTML = notesHtml || '<p style="text-align: center;">No notes uploaded</p>';
}

function filterNotes() {
    let search = document.getElementById('noteSearch').value.toLowerCase();
    let courseId = document.getElementById('noteCourseFilter').value;
    
    let filtered = notes.filter(note => {
        let matchSearch = note.title.toLowerCase().includes(search) || 
                         note.description.toLowerCase().includes(search);
        let matchCourse = !courseId || note.courseId == courseId;
        return matchSearch && matchCourse;
    });
    
    displayNotes(filtered);
}

function showUploadNoteModal() {
    let select = document.getElementById('noteCourse');
    select.innerHTML = '<option value="">Choose a course...</option>' + 
        courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    document.getElementById('uploadNoteModal').style.display = 'block';
}

function updateFileName(input) {
    if (input.files.length > 0) {
        document.getElementById('fileName').textContent = input.files[0].name;
    }
}

function uploadNote(event) {
    event.preventDefault();
    
    let file = document.getElementById('noteFile').files[0];
    if (!file) {
        alert('Please select a file');
        return;
    }

    let reader = new FileReader();
    reader.onload = function(e) {
        let newNote = {
            id: notes.length + 1,
            title: document.getElementById('noteTitle').value,
            description: document.getElementById('noteDescription').value,
            courseId: parseInt(document.getElementById('noteCourse').value),
            fileName: file.name,
            fileData: e.target.result,
            uploadDate: new Date().toISOString()
        };
        
        notes.push(newNote);
        saveToLocalStorage();
        closeModal('uploadNoteModal');
        document.getElementById('uploadNoteForm').reset();
        document.getElementById('fileName').textContent = 'Click to upload PDF, DOC, or TXT';
        loadNotes();
        loadDashboard();
        alert('Note uploaded successfully!');
    };
    reader.readAsDataURL(file);
}

function downloadNote(id) {
    let note = notes.find(n => n.id === id);
    if (note) {
        const link = document.createElement('a');
        link.href = note.fileData;
        link.download = note.fileName;
        link.click();
    }
}

function deleteNote(id) {
    if (confirm('Delete this note?')) {
        notes = notes.filter(n => n.id !== id);
        saveToLocalStorage();
        loadNotes();
        loadDashboard();
    }
}

// ============ ANSWERS ============
function loadExamFilter() {
    let filter = document.getElementById('answerExamFilter');
    filter.innerHTML = '<option value="">Select Exam</option>' + 
        exams.map(e => `<option value="${e.id}">${e.title} - ${e.courseName}</option>`).join('');
}

function loadStudentAnswers() {
    let examId = document.getElementById('answerExamFilter').value;
    if (!examId) {
        document.getElementById('answersList').innerHTML = '<p style="text-align: center;">Select an exam to view answers</p>';
        return;
    }

    let examMarks = marks.filter(m => m.examId == examId);
    let exam = exams.find(e => e.id == examId);

    if (examMarks.length === 0) {
        document.getElementById('answersList').innerHTML = '<p style="text-align: center;">No submissions for this exam</p>';
        return;
    }

    let html = `<h4 style="margin-bottom: 1rem;">${exam.title} - Student Answers</h4>`;
    
    examMarks.forEach(mark => {
        html += `
            <div class="answer-item">
                <div class="answer-header">
                    <span>${mark.studentName} (${mark.matricule})</span>
                    <span>Score: ${mark.score}/${mark.totalMarks}</span>
                </div>
        `;
        
        if (mark.answers) {
            mark.answers.forEach((answer, i) => {
                let question = exam.questions[i];
                if (question) {
                    let isCorrect = answer === question.correct;
                    html += `
                        <div class="student-answer">
                            <strong>Q${i+1}:</strong> ${question.text}<br>
                            <strong>Student Answer:</strong> ${answer || 'Not answered'}<br>
                            <strong>Correct Answer:</strong> ${question.correct}. ${question.options[question.correct]}<br>
                            <span class="${isCorrect ? 'correct-answer' : 'wrong-answer'}">
                                ${isCorrect ? '✓ Correct' : '✗ Incorrect'}
                            </span>
                        </div>
                    `;
                }
            });
        }
        html += '</div>';
    });

    document.getElementById('answersList').innerHTML = html;
}

// ============ SIMULATOR ============
function loadSimulator() {
    // Load available exams
    let examsHtml = '';
    if (exams.length === 0) {
        examsHtml = '<p>No exams available. Create an exam first.</p>';
    } else {
        exams.forEach(exam => {
            examsHtml += `
                <div class="student-item">
                    <span><strong>${exam.title}</strong> (${exam.courseName})</span>
                    <span class="badge badge-info">${exam.questions.length} questions</span>
                </div>
            `;
        });
    }
    document.getElementById('availableExamsList').innerHTML = examsHtml;

    // Load registered students
    let studentsHtml = '';
    if (users.length === 0) {
        studentsHtml = '<p>No students registered. Add a sample student.</p>';
    } else {
        users.forEach(student => {
            studentsHtml += `
                <div class="student-item">
                    <span><strong>${student.fullName}</strong> (${student.email})</span>
                    <span class="badge badge-success">Enrolled: ${student.enrolledCourses?.length || 0}</span>
                </div>
            `;
        });
    }
    document.getElementById('registeredStudentsList').innerHTML = studentsHtml;
}

function simulateRandomSubmission() {
    if (exams.length === 0) {
        alert('No exams available. Create an exam first.');
        return;
    }

    if (users.length === 0) {
        alert('No students registered. Add a sample student first.');
        return;
    }

    let randomExam = exams[Math.floor(Math.random() * exams.length)];
    let randomStudent = users[Math.floor(Math.random() * users.length)];
    
    // Generate random answers
    let answers = randomExam.questions.map(() => {
        let options = ['A', 'B', 'C', 'D'];
        return options[Math.floor(Math.random() * options.length)];
    });
    
    // Calculate score
    let correctCount = 0;
    randomExam.questions.forEach((question, index) => {
        if (answers[index] === question.correct) {
            correctCount++;
        }
    });
    
    let percentage = (correctCount / randomExam.questions.length * 100).toFixed(1);
    
    let mark = {
        id: marks.length + 1,
        studentId: randomStudent.id,
        studentName: randomStudent.fullName,
        matricule: randomStudent.matricule || 'TEST001',
        courseId: randomExam.courseId,
        courseName: randomExam.courseName,
        examId: randomExam.id,
        examTitle: randomExam.title,
        score: correctCount,
        totalMarks: randomExam.questions.length,
        percentage: percentage,
        answers: answers,
        submittedAt: new Date().toISOString()
    };
    
    marks.push(mark);
    saveToLocalStorage();
    
    alert(`Simulated submission created!\nStudent: ${randomStudent.fullName}\nExam: ${randomExam.title}\nScore: ${correctCount}/${randomExam.questions.length} (${percentage}%)`);
    
    loadSimulator();
}

// ============ UTILITIES ============
function saveToLocalStorage() {
    localStorage.setItem('courses', JSON.stringify(courses));
    localStorage.setItem('exams', JSON.stringify(exams));
    localStorage.setItem('marks', JSON.stringify(marks));
    localStorage.setItem('notes', JSON.stringify(notes));
    localStorage.setItem('students', JSON.stringify(users));
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// ============ INITIALIZATION ============
window.onload = function() {
    checkAdminSession();
    
    // Add logout button to admin profile
    const adminProfile = document.querySelector('.admin-profile');
    const logoutButton = document.createElement('button');
    logoutButton.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
    logoutButton.style.marginLeft = '10px';
    logoutButton.style.padding = '8px 16px';
    logoutButton.style.backgroundColor = '#dc3545';
    logoutButton.style.color = 'white';
    logoutButton.style.border = 'none';
    logoutButton.style.borderRadius = '5px';
    logoutButton.style.cursor = 'pointer';
    logoutButton.onclick = logout;
    adminProfile.appendChild(logoutButton);

    loadDashboard();
    saveToLocalStorage();
};

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};