
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskSubject = document.getElementById("taskSubject");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDeadline = document.getElementById("taskDeadline");
const editTaskId = document.getElementById("editTaskId");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");
const taskList = document.getElementById("taskList");
const taskListCount = document.getElementById("taskListCount");

const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const pendingTasksEl = document.getElementById("pendingTasks");
const progressPercentEl = document.getElementById("progressPercent");
const progressBar = document.getElementById("progressBar");
const progressCaption = document.getElementById("progressCaption");
const todayDate = document.getElementById("todayDate");

let tasks = [];
let currentFilter = "all";

// ----------------------------------
// Load saved tasks
// ----------------------------------

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem("studyPlannerTasks");
    tasks = savedTasks ? JSON.parse(savedTasks) : [];

    if (!Array.isArray(tasks)) {
      tasks = [];
    }
  } catch (error) {
    tasks = [];
  }

  renderTasks();
  updateStatistics();
}

// ----------------------------------
// Save tasks
// ----------------------------------

function saveTasks() {
  localStorage.setItem(
    "studyPlannerTasks",
    JSON.stringify(tasks)
  );
}

// ----------------------------------
// Display current date
// ----------------------------------

function displayToday() {
  const today = new Date();

  todayDate.textContent = today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// ----------------------------------
// Add or edit task
// ----------------------------------

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = taskTitle.value.trim();
  const subject = taskSubject.value.trim();
  const description = taskDescription.value.trim();
  const priority = taskPriority.value;
  const deadline = taskDeadline.value;
  const editingId = editTaskId.value;

  if (!title || !subject) {
    alert("Please enter task name and subject.");
    return;
  }

  if (editingId) {
    const task = tasks.find(
      (item) => item.id === Number(editingId)
    );

    if (task) {
      task.title = title;
      task.subject = subject;
      task.description = description;
      task.priority = priority;
      task.deadline = deadline;

      saveTasks();
      resetForm();
      renderTasks();
      updateStatistics();

      alert("Task updated successfully!");
    }
  } else {
    const newTask = {
      id: Date.now(),
      title,
      subject,
      description,
      priority,
      deadline,
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);

    saveTasks();
    resetForm();
    renderTasks();
    updateStatistics();
  }
});

// ----------------------------------
// Render tasks
// ----------------------------------

function renderTasks() {
  let filteredTasks = [...tasks];

  if (currentFilter === "pending") {
    filteredTasks = tasks.filter(
      (task) => !task.completed
    );
  }

  if (currentFilter === "completed") {
    filteredTasks = tasks.filter(
      (task) => task.completed
    );
  }

  taskListCount.textContent =
    `${filteredTasks.length} ${
      filteredTasks.length === 1 ? "task" : "tasks"
    }`;

  if (filteredTasks.length === 0) {
    const emptyMessage =
      currentFilter === "completed"
        ? "No completed tasks yet."
        : currentFilter === "pending"
        ? "You have no pending tasks!"
        : "Add your first study task above to get started.";

    taskList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>No tasks found</h3>
        <p>${escapeHTML(emptyMessage)}</p>
      </div>
    `;

    return;
  }

  taskList.innerHTML = filteredTasks
    .map((task) => createTaskCard(task))
    .join("");
}

// ----------------------------------
// Create task card
// ----------------------------------

function createTaskCard(task) {
  const completedClass = task.completed ? "completed" : "";

  const priorityClass =
    task.priority === "High"
      ? "priority-high"
      : task.priority === "Low"
      ? "priority-low"
      : "priority-medium";

  const priorityIcon =
    task.priority === "High"
      ? "🔴"
      : task.priority === "Low"
      ? "🟢"
      : "🟠";

  const deadlineText = task.deadline
    ? formatDeadline(task.deadline)
    : "No deadline";

  return `
    <article class="task-card ${completedClass}">
      <div class="task-card-top">
        <div>
          <div class="task-title">
            ${escapeHTML(task.title)}
          </div>

          <div class="task-subject">
            📚 ${escapeHTML(task.subject)}
          </div>
        </div>
      </div>

      ${
        task.description
          ? `<div class="task-description">
              ${escapeHTML(task.description)}
            </div>`
          : ""
      }

      <div class="task-badges">
        <span class="badge ${priorityClass}">
          ${priorityIcon} ${escapeHTML(task.priority)}
        </span>

        <span class="badge deadline-badge">
          📅 ${escapeHTML(deadlineText)}
        </span>

        ${
          task.completed
            ? `<span class="badge priority-low">✓ Completed</span>`
            : ""
        }
      </div>

      <div class="task-actions">
        <button
          class="task-action-btn complete-btn"
          data-action="toggle"
          data-id="${task.id}"
        >
          ${task.completed ? "↩ Undo" : "✓ Complete"}
        </button>

        <button
          class="task-action-btn"
          data-action="edit"
          data-id="${task.id}"
        >
          ✏️ Edit
        </button>

        <button
          class="task-action-btn delete-btn"
          data-action="delete"
          data-id="${task.id}"
        >
          🗑 Delete
        </button>
      </div>
    </article>
  `;
}

// ----------------------------------
// Task actions
// ----------------------------------

taskList.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  if (action === "toggle") {
    toggleTask(id);
  }

  if (action === "edit") {
    editTask(id);
  }

  if (action === "delete") {
    deleteTask(id);
  }
});

// ----------------------------------
// Complete / undo
// ----------------------------------

function toggleTask(id) {
  const task = tasks.find(
    (item) => item.id === id
  );

  if (!task) return;

  task.completed = !task.completed;

  saveTasks();
  renderTasks();
  updateStatistics();
}

// ----------------------------------
// Edit task
// ----------------------------------

function editTask(id) {
  const task = tasks.find(
    (item) => item.id === id
  );

  if (!task) return;

  taskTitle.value = task.title;
  taskSubject.value = task.subject;
  taskDescription.value = task.description || "";
  taskPriority.value = task.priority;
  taskDeadline.value = task.deadline || "";
  editTaskId.value = task.id;

  formTitle.textContent = "Edit Your Task";
  submitBtn.textContent = "Save Changes";
  cancelEditBtn.classList.remove("hidden");

  document
    .querySelector(".task-form-card")
    .scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  taskTitle.focus();
}

// ----------------------------------
// Delete task
// ----------------------------------

function deleteTask(id) {
  const task = tasks.find(
    (item) => item.id === id
  );

  if (!task) return;

  const confirmed = confirm(
    `Delete "${task.title}"?`
  );

  if (!confirmed) return;

  tasks = tasks.filter(
    (item) => item.id !== id
  );

  saveTasks();
  renderTasks();
  updateStatistics();
}

// ----------------------------------
// Reset form
// ----------------------------------

function resetForm() {
  taskForm.reset();
  editTaskId.value = "";

  formTitle.textContent = "Add a New Task";
  submitBtn.textContent = "+ Add Task";

  cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", resetForm);

// ----------------------------------
// Filters
// ----------------------------------

const filterButtons = document.querySelectorAll(
  ".filter-btn"
);

filterButtons.forEach((button) => {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    renderTasks();
  });
});

// ----------------------------------
// Statistics & progress
// ----------------------------------

function updateStatistics() {
  const total = tasks.length;

  const completed = tasks.filter(
    (task) => task.completed
  ).length;

  const pending = total - completed;

  const percentage =
    total === 0
      ? 0
      : Math.round((completed / total) * 100);

  totalTasksEl.textContent = total;
  completedTasksEl.textContent = completed;
  pendingTasksEl.textContent = pending;

  progressPercentEl.textContent = `${percentage}%`;
  progressBar.style.width = `${percentage}%`;

  if (total === 0) {
    progressCaption.textContent =
      "Let's complete your first task!";
  } else if (percentage === 100) {
    progressCaption.textContent =
      "Amazing! All tasks completed. 🎉";
  } else if (percentage >= 75) {
    progressCaption.textContent =
      "Almost there! Keep up the great work.";
  } else if (percentage >= 40) {
    progressCaption.textContent =
      "Good progress! Keep moving forward.";
  } else {
    progressCaption.textContent =
      "One task at a time. You've got this!";
  }
}

// ----------------------------------
// Format deadline
// ----------------------------------

function formatDeadline(dateString) {
  if (!dateString) return "No deadline";

  const parts = dateString.split("-");

  if (parts.length !== 3) return dateString;

  const date = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// ----------------------------------
// Safe HTML output
// ----------------------------------

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[char];
  });
}

// ----------------------------------
// Start application
// ----------------------------------

displayToday();
loadTasks();
