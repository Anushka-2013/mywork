const STORAGE_KEY = "focuslist.tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyCta = document.getElementById("emptyCta");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const doneCount = document.getElementById("doneCount");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const progressHint = document.getElementById("progressHint");
const statusPill = document.getElementById("statusPill");
const todayDate = document.getElementById("todayDate");

let tasks = getStoredTasks();
let currentFilter = "all";
let editingTaskId = null;

todayDate.textContent = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long"
}).format(new Date());

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getStoredTasks() {
  try {
    const storedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(storedTasks) ? storedTasks : [];
  } catch {
    return [];
  }
}

function getTaskId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createTask(title, priority) {
  return {
    id: getTaskId(),
    title,
    priority,
    completed: false,
    createdAt: new Date().toISOString()
  };
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function getEmptyCopy() {
  if (currentFilter === "active") {
    return {
      title: "Nothing active",
      text: "All clear here. Switch filters or add a fresh task.",
      showCta: false
    };
  }

  if (currentFilter === "completed") {
    return {
      title: "No completed tasks",
      text: "Finished work will show up here.",
      showCta: false
    };
  }

  return {
    title: "No tasks yet",
    text: "Add your first task and start building momentum.",
    showCta: true
  };
}

function getTaskPriority(task) {
  return task.priority || "Normal";
}

function getPriorityClass(task) {
  return getTaskPriority(task).toLowerCase();
}

function formatTime(dateString) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(dateString));
}

function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = getVisibleTasks();

  visibleTasks.forEach((task) => {
    const priorityValue = getTaskPriority(task);
    const priorityClass = getPriorityClass(task);
    const item = document.createElement("li");
    item.className = `task-item priority-${priorityClass}${task.completed ? " completed" : ""}`;
    item.dataset.id = task.id;

    const checkButton = document.createElement("button");
    checkButton.className = "task-check";
    checkButton.type = "button";
    checkButton.setAttribute("aria-label", task.completed ? "Mark task active" : "Mark task complete");
    checkButton.textContent = task.completed ? "\u2713" : "";

    const content = document.createElement("div");
    content.className = "task-content";

    if (editingTaskId === task.id) {
      const editInput = document.createElement("input");
      editInput.className = "edit-input";
      editInput.type = "text";
      editInput.value = task.title;
      editInput.maxLength = 90;
      editInput.setAttribute("aria-label", "Edit task name");
      content.append(editInput);
      requestAnimationFrame(() => {
        editInput.focus();
        editInput.select();
      });
    } else {
      const title = document.createElement("span");
      title.className = "task-title";
      title.textContent = task.title;
      content.append(title);
    }

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    priority.className = `priority ${priorityClass}`;
    priority.textContent = priorityValue;

    const time = document.createElement("span");
    time.textContent = `Added ${formatTime(task.createdAt)}`;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-btn";
    editButton.type = "button";
    editButton.title = editingTaskId === task.id ? "Save task" : "Edit task";
    editButton.setAttribute("aria-label", editingTaskId === task.id ? "Save task" : "Edit task");
    editButton.textContent = editingTaskId === task.id ? "\u2713" : "\u270E";

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-btn delete";
    deleteButton.type = "button";
    deleteButton.title = "Delete task";
    deleteButton.setAttribute("aria-label", "Delete task");
    deleteButton.textContent = "\u00D7";

    meta.append(priority, time);
    content.append(meta);
    actions.append(editButton, deleteButton);
    item.append(checkButton, content, actions);
    taskList.appendChild(item);
  });

  updateSummary();
  updateEmptyState(visibleTasks.length);
}

function updateEmptyState(visibleCount) {
  const emptyCopy = getEmptyCopy();
  emptyState.querySelector("h2").textContent = emptyCopy.title;
  emptyState.querySelector("p").textContent = emptyCopy.text;
  emptyCta.hidden = !emptyCopy.showCta;
  emptyState.classList.toggle("show", visibleCount === 0);
}

function updateSummary() {
  const total = tasks.length;
  const done = tasks.filter((task) => task.completed).length;
  const active = total - done;
  const progress = total ? Math.round((done / total) * 100) : 0;

  totalCount.textContent = total;
  activeCount.textContent = active;
  doneCount.textContent = done;
  progressText.textContent = `${progress}% done`;
  progressBar.style.width = `${progress}%`;
  progressHint.textContent = getProgressHint(total, done, active);
  statusPill.textContent = getStatusText(total, active);
  clearCompletedBtn.disabled = done === 0;
}

function getProgressHint(total, done, active) {
  if (total === 0) {
    return "Add a task to begin.";
  }

  if (active === 0) {
    return "Done for now. Nice finish.";
  }

  if (done === 0) {
    return `${active} task${active === 1 ? "" : "s"} ready to start.`;
  }

  return `${active} active, ${done} completed.`;
}

function getStatusText(total, active) {
  if (total === 0) {
    return "No tasks";
  }

  if (active === 0) {
    return "All done";
  }

  return `${active} active`;
}

function finishEditing(task, value) {
  const updatedTitle = value.trim();

  if (updatedTitle) {
    task.title = updatedTitle;
  }

  editingTaskId = null;
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();

  if (!title) {
    return;
  }

  tasks.unshift(createTask(title, priorityInput.value));
  saveTasks();
  renderTasks();

  taskForm.reset();
  priorityInput.value = "Normal";
  taskInput.focus();
});

taskList.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");

  if (!item) {
    return;
  }

  const task = tasks.find((entry) => entry.id === item.dataset.id);

  if (!task) {
    return;
  }

  if (event.target.classList.contains("task-check")) {
    task.completed = !task.completed;
  }

  if (event.target.classList.contains("delete")) {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    if (editingTaskId === task.id) {
      editingTaskId = null;
    }
  }

  if (event.target.getAttribute("aria-label") === "Edit task") {
    editingTaskId = task.id;
    renderTasks();
    return;
  }

  if (event.target.getAttribute("aria-label") === "Save task") {
    const editInput = item.querySelector(".edit-input");
    if (!editInput) {
      return;
    }

    finishEditing(task, editInput.value);
    return;
  }

  saveTasks();
  renderTasks();
});

taskList.addEventListener("keydown", (event) => {
  if (!event.target.classList.contains("edit-input")) {
    return;
  }

  const item = event.target.closest(".task-item");
  if (!item) {
    return;
  }

  const task = tasks.find((entry) => entry.id === item.dataset.id);

  if (!task) {
    return;
  }

  if (event.key === "Enter") {
    finishEditing(task, event.target.value);
  }

  if (event.key === "Escape") {
    editingTaskId = null;
    renderTasks();
  }
});

taskList.addEventListener("focusout", (event) => {
  if (!event.target.classList.contains("edit-input")) {
    return;
  }

  const nextElement = event.relatedTarget;

  if (nextElement && nextElement.getAttribute("aria-label") === "Save task") {
    return;
  }

  const item = event.target.closest(".task-item");
  if (!item) {
    return;
  }

  const task = tasks.find((entry) => entry.id === item.dataset.id);

  if (task) {
    finishEditing(task, event.target.value);
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => filterButton.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

emptyCta.addEventListener("click", () => {
  taskInput.focus();
});

renderTasks();
