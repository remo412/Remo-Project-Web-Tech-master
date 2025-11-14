(() => {
  const API_BASE_URL = 'http://localhost:5000/api/students';

  const form = document.getElementById('studentForm');
  const studentId = document.getElementById('studentId');
  const statusMessage = document.getElementById('statusMessage');
  const statusText = document.getElementById('statusText');
  const tableBody = document.getElementById('studentTableBody');
  const searchInput = document.getElementById('searchInput');
  const resetButton = document.getElementById('resetButton');
  const submitButton = document.getElementById('submitButton');
  const studentCount = document.getElementById('studentCount');

  let editingId = null;

  function showMessage(message, type = 'success') {
    statusText.textContent = message;
    statusMessage.className = `alert alert-${type} alert-dismissible fade show`;
    statusMessage.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (statusMessage.style.display === 'block') {
        clearMessage();
      }
    }, 5000);
  }

  function clearMessage() {
    statusText.textContent = '';
    statusMessage.className = 'alert';
    statusMessage.style.display = 'none';
  }

  function resetForm() {
    form.reset();
    editingId = null;
    studentId.value = '';
    submitButton.textContent = '💾 Save Student';
    form.classList.remove('was-validated');
  }

  function validateForm() {
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return false;
    }

    form.classList.remove('was-validated');
    return true;
  }

  function updateStudentCount(count) {
    studentCount.textContent = count;
  }

  function renderStudents(students) {
    updateStudentCount(students.length);

    if (!students.length) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center text-muted py-5">
            <i class="fas fa-inbox fa-3x mb-3 d-block opacity-50"></i>
            No students found. Add a new record to get started.
          </td>
        </tr>
      `;
      return;
    }

    const rows = students
      .map((student) => {
        let badgeClass = 'bg-secondary';
        let gradeIcon = '📊';
        
        if (student.grade === 'A') {
          badgeClass = 'bg-success';
          gradeIcon = '⭐';
        } else if (student.grade === 'F') {
          badgeClass = 'bg-danger';
          gradeIcon = '⚠️';
        }

        return `
          <tr data-id="${student._id}">
            <td>
              <div class="fw-semibold">
                <i class="fas fa-user-circle me-2" style="color: var(--primary-color);"></i>${student.name}
              </div>
              <div class="small text-muted">
                <i class="fas fa-envelope me-1"></i>${student.email}
              </div>
            </td>
            <td>
              <i class="fas fa-barcode me-2" style="color: #6c757d;"></i>${student.enrollmentNumber}
            </td>
            <td>
              <i class="fas fa-book me-2" style="color: #0d6efd;"></i>${student.course}
            </td>
            <td>
              <span class="badge ${badgeClass}">
                ${gradeIcon} ${student.grade}
              </span>
            </td>
            <td class="text-end">
              <button class="btn btn-sm btn-outline-primary" data-action="edit" title="Edit">
                <i class="fas fa-edit me-1"></i>Edit
              </button>
              <button class="btn btn-sm btn-outline-danger" data-action="delete" title="Delete">
                <i class="fas fa-trash me-1"></i>Delete
              </button>
            </td>
          </tr>
        `;
      })
      .join('');

    tableBody.innerHTML = rows;
  }

  async function fetchStudents(query = '') {
    try {
      const endpoint = query
        ? `${API_BASE_URL}/search?query=${encodeURIComponent(query)}`
        : API_BASE_URL;

      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error('Failed to load students');
      }

      const data = await response.json();
      renderStudents(data);
    } catch (error) {
      showMessage('❌ ' + error.message, 'danger');
      renderStudents([]);
    }
  }

  async function saveStudent(event) {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    const requestOptions = {
      method: editingId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    };

    const endpoint = editingId ? `${API_BASE_URL}/${editingId}` : API_BASE_URL;

    try {
      const response = await fetch(endpoint, requestOptions);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody.message || 'Unable to save student';
        throw new Error(message);
      }

      await fetchStudents(searchInput.value.trim());
      const successMessage = editingId 
        ? '✅ Student updated successfully' 
        : '✅ Student added successfully';
      showMessage(successMessage, 'success');
      resetForm();
    } catch (error) {
      showMessage('❌ ' + error.message, 'danger');
    }
  }

  function populateFormWithStudent(student) {
    editingId = student._id;
    studentId.value = student._id;
    form.name.value = student.name;
    form.email.value = student.email;
    form.enrollmentNumber.value = student.enrollmentNumber;
    form.course.value = student.course;
    form.grade.value = student.grade;
    form.notes.value = student.notes || '';
    submitButton.innerHTML = '<i class="fas fa-sync me-2"></i>Update Student';
    clearMessage();
    
    // Scroll to form
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleTableClick(event) {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) {
      return;
    }

    const row = event.target.closest('tr');
    const id = row?.dataset.id;

    if (!id) {
      return;
    }

    if (action === 'edit') {
      try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) {
          throw new Error('Unable to fetch student details');
        }

        const student = await response.json();
        populateFormWithStudent(student);
      } catch (error) {
        showMessage('❌ ' + error.message, 'danger');
      }
    }

    if (action === 'delete') {
      const confirmed = window.confirm(
        '🗑️ Delete this student? This action cannot be undone.'
      );
      if (!confirmed) {
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) {
          throw new Error('Failed to delete student');
        }

        await fetchStudents(searchInput.value.trim());
        showMessage('✅ Student removed successfully', 'success');
        if (editingId === id) {
          resetForm();
        }
      } catch (error) {
        showMessage('❌ ' + error.message, 'danger');
      }
    }
  }

  function setupEventListeners() {
    form.addEventListener('submit', saveStudent);
    resetButton.addEventListener('click', () => {
      resetForm();
      clearMessage();
    });

    tableBody.addEventListener('click', handleTableClick);

    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const term = searchInput.value.trim();
        fetchStudents(term);
      }, 300);
    });
  }

  async function init() {
    setupEventListeners();
    await fetchStudents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
