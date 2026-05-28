const STORAGE_KEY = "focuslist.tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const doneCount = document.getElementById("doneCount");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const todayDate = document.getElementById("todayDate");

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = "all";

todayDate.textContent = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long"
}).format(new Date());

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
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
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;
    item.dataset.id = task.id;

    const checkButton = document.createElement("button");
    checkButton.className = "task-check";
    checkButton.type = "button";
    checkButton.setAttribute("aria-label", task.completed ? "Mark task active" : "Mark task complete");
    checkButton.textContent = task.completed ? "OK" : "";

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = task.priority;

    const time = document.createElement("span");
    time.textContent = `Added ${formatTime(task.createdAt)}`;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-btn";
    editButton.type = "button";
    editButton.title = "Edit task";
    editButton.setAttribute("aria-label", "Edit task");
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-btn delete";
    deleteButton.type = "button";
    deleteButton.title = "Delete task";
    deleteButton.setAttribute("aria-label", "Delete task");
    deleteButton.textContent = "Del";

    meta.append(priority, time);
    content.append(title, meta);
    actions.append(editButton, deleteButton);
    item.append(checkButton, content, actions);
    taskList.appendChild(item);
  });

  updateSummary();
  emptyState.classList.toggle("show", visibleTasks.length === 0);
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
  clearCompletedBtn.disabled = done === 0;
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
  priorityInput.value = "normal";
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
  }

  if (event.target.getAttribute("aria-label") === "Edit task") {
    const updatedTitle = prompt("Update task", task.title);

    if (updatedTitle !== null && updatedTitle.trim()) {
      task.title = updatedTitle.trim();
    }
  }

  saveTasks();
  renderTasks();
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

renderTasks();
