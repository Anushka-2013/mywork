/* =========================================================
   FOCUSLIST — COMPLETE JAVASCRIPT
   ========================================================= */


/* =========================================================
   STORAGE KEYS
   ========================================================= */

const STORAGE_KEY = "focuslist.tasks";
const XP_KEY = "focuslist.xp";
const STREAK_KEY = "focuslist.streak";
const LAST_COMPLETED_KEY = "focuslist.lastCompleted";
const THEME_KEY = "focuslist.theme";

const CHALLENGE_KEY = "focuslist.challengeDate";
const CHALLENGE_REWARD_KEY = "focuslist.challengeRewarded";
const CHALLENGE_COUNT_KEY = "focuslist.challengeCount";


/* =========================================================
   DOM ELEMENTS
   ========================================================= */

const taskForm =
  document.getElementById("taskForm");

const taskInput =
  document.getElementById("taskInput");

const priorityInput =
  document.getElementById("priorityInput");

const taskList =
  document.getElementById("taskList");

const emptyState =
  document.getElementById("emptyState");

const emptyCta =
  document.getElementById("emptyCta");

const clearCompletedBtn =
  document.getElementById("clearCompletedBtn");

const filterButtons =
  document.querySelectorAll(".filter-btn");

const sortBtn =
  document.getElementById("sortBtn");


/* =========================================================
   SUMMARY ELEMENTS
   ========================================================= */

const totalCount =
  document.getElementById("totalCount");

const doneCount =
  document.getElementById("doneCount");

const progressText =
  document.getElementById("progressText");

const progressRing =
  document.getElementById("progressRing");

const ringValue =
  document.getElementById("ringValue");

const progressTitle =
  document.getElementById("progressTitle");

const progressHint =
  document.getElementById("progressHint");

const focusMessage =
  document.getElementById("focusMessage");

const todayDate =
  document.getElementById("todayDate");


/* =========================================================
   XP / LEVEL / STREAK
   ========================================================= */

const xpCount =
  document.getElementById("xpCount");

const streakCount =
  document.getElementById("streakCount");

const levelLabel =
  document.getElementById("levelLabel");

const levelName =
  document.getElementById("levelName");

const levelProgress =
  document.getElementById("levelProgress");

const levelBar =
  document.getElementById("levelBar");


/* =========================================================
   CHALLENGE
   ========================================================= */

const challengeBar =
  document.getElementById("challengeBar");

const challengeCount =
  document.getElementById("challengeCount");

const challengeReward =
  document.getElementById("challengeReward");


/* =========================================================
   TIMER
   ========================================================= */

const timerDisplay =
  document.getElementById("timerDisplay");

const timerStatus =
  document.getElementById("timerStatus");

const startTimerBtn =
  document.getElementById("startTimer");

const resetTimerBtn =
  document.getElementById("resetTimer");

const skipTimerBtn =
  document.getElementById("skipTimer");


/* =========================================================
   THEME
   ========================================================= */

const themeToggle =
  document.getElementById("themeToggle");


/* =========================================================
   SHARE
   ========================================================= */

const shareBtn =
  document.getElementById("shareBtn");

const shareDialog =
  document.getElementById("shareDialog");

const closeDialog =
  document.getElementById("closeDialog");

const copyProgress =
  document.getElementById("copyProgress");

const shareBig =
  document.getElementById("shareBig");

const shareDetails =
  document.getElementById("shareDetails");

const shareStreak =
  document.getElementById("shareStreak");


/* =========================================================
   TOAST
   ========================================================= */

const toast =
  document.getElementById("toast");


/* =========================================================
   CONSTANTS
   ========================================================= */

const PRIORITY_ORDER = {
  High: 0,
  Normal: 1,
  Low: 2
};

const FOCUS_DURATION =
  25 * 60;

const TASK_XP =
  20;

const CHALLENGE_XP =
  50;

const TIMER_XP =
  5;

const DAILY_CHALLENGE_TARGET =
  5;


/* =========================================================
   STATE
   ========================================================= */

let tasks =
  getStoredTasks();

let currentFilter =
  "all";

let editingTaskId =
  null;

let prioritySortDirection =
  "high";

let toastTimer =
  null;

let xp =
  Number(
    localStorage.getItem(XP_KEY)
  ) || 0;

let streak =
  Number(
    localStorage.getItem(STREAK_KEY)
  ) || 0;


/* =========================================================
   TIMER STATE
   ========================================================= */

let timerSeconds =
  FOCUS_DURATION;

let timerInterval =
  null;

let timerStarted =
  false;


/* =========================================================
   TODAY DATE
   ========================================================= */

if (todayDate) {

  todayDate.textContent =
    new Intl.DateTimeFormat(
      "en-IN",
      {
        weekday: "long",
        day: "numeric",
        month: "long"
      }
    ).format(
      new Date()
    );

}


/* =========================================================
   DATE HELPERS
   ========================================================= */

function getDateKey(
  date = new Date()
) {

  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      date.getDate()
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;

}


function getYesterdayKey() {

  const yesterday =
    new Date();

  yesterday.setDate(
    yesterday.getDate() - 1
  );

  return getDateKey(
    yesterday
  );

}


/* =========================================================
   STORAGE
   ========================================================= */

function saveTasks() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(tasks)
  );

}


function getStoredTasks() {

  try {

    const storedTasks =
      JSON.parse(
        localStorage.getItem(
          STORAGE_KEY
        )
      );

    if (
      !Array.isArray(
        storedTasks
      )
    ) {

      return [];

    }

    return storedTasks.map(
      task => ({

        ...task,

        completed:
          Boolean(
            task.completed
          ),

        priority:
          task.priority ||
          "Normal"

      })
    );

  } catch {

    return [];

  }

}


function saveXP() {

  localStorage.setItem(
    XP_KEY,
    String(
      Math.max(
        0,
        xp
      )
    )
  );

}


function saveStreak() {

  localStorage.setItem(
    STREAK_KEY,
    String(
      Math.max(
        0,
        streak
      )
    )
  );

}


/* =========================================================
   XP
   ========================================================= */

function changeXP(amount) {

  xp =
    Math.max(
      0,
      xp + amount
    );

  saveXP();

}


function getTaskXP() {

  return tasks.filter(
    task =>
      task.completed
  ).length * TASK_XP;

}


/* =========================================================
   TOAST
   ========================================================= */

function showToast(message) {

  if (!toast) {
    return;
  }

  toast.textContent =
    message;

  toast.classList.add(
    "show"
  );

  clearTimeout(
    toastTimer
  );

  toastTimer =
    setTimeout(
      () => {

        toast.classList.remove(
          "show"
        );

      },
      2200
    );

}


/* =========================================================
   TASK ID
   ========================================================= */

function getTaskId() {

  if (
    window.crypto &&
    typeof window.crypto.randomUUID ===
      "function"
  ) {

    return window.crypto.randomUUID();

  }

  return (
    `${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`
  );

}


/* =========================================================
   CREATE TASK
   ========================================================= */

function createTask(
  title,
  priority
) {

  return {

    id:
      getTaskId(),

    title,

    priority,

    completed:
      false,

    completedAt:
      null,

    createdAt:
      new Date().toISOString()

  };

}


/* =========================================================
   TASK FILTER
   ========================================================= */

function getVisibleTasks() {

  if (
    currentFilter ===
    "active"
  ) {

    return tasks.filter(
      task =>
        !task.completed
    );

  }

  if (
    currentFilter ===
    "completed"
  ) {

    return tasks.filter(
      task =>
        task.completed
    );

  }

  return tasks;

}


/* =========================================================
   EMPTY STATE
   ========================================================= */

function getEmptyCopy() {

  if (
    currentFilter ===
    "active"
  ) {

    return {

      title:
        "Nothing active",

      text:
        "All clear here. Switch filters or add a fresh task.",

      showCta:
        false

    };

  }

  if (
    currentFilter ===
    "completed"
  ) {

    return {

      title:
        "No completed tasks",

      text:
        "Finished work will show up here.",

      showCta:
        false

    };

  }

  return {

    title:
      "No tasks yet",

    text:
      "Add your first task and start building momentum.",

    showCta:
      true

  };

}


/* =========================================================
   PRIORITY
   ========================================================= */

function getTaskPriority(task) {

  return (
    task.priority ||
    "Normal"
  );

}


function getPriorityClass(task) {

  return getTaskPriority(
    task
  ).toLowerCase();

}


/* =========================================================
   FORMAT TIME
   ========================================================= */

function formatTime(
  dateString
) {

  const date =
    new Date(
      dateString
    );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return "Added recently";

  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      hour: "numeric",
      minute: "2-digit"
    }
  ).format(
    date
  );

}


/* =========================================================
   RENDER TASKS
   ========================================================= */

function renderTasks() {

  if (!taskList) {
    return;
  }

  taskList.innerHTML =
    "";

  const visibleTasks =
    getVisibleTasks();


  visibleTasks.forEach(
    task => {

      const priorityValue =
        getTaskPriority(
          task
        );

      const priorityClass =
        getPriorityClass(
          task
        );


      const item =
        document.createElement(
          "li"
        );

      item.className =
        `task-item priority-${priorityClass}`;

      if (
        task.completed
      ) {

        item.classList.add(
          "completed"
        );

      }

      item.dataset.id =
        task.id;


      /* CHECK */

      const checkButton =
        document.createElement(
          "button"
        );

      checkButton.className =
        "task-check";

      checkButton.type =
        "button";

      checkButton.setAttribute(
        "aria-label",
        task.completed
          ? "Mark task active"
          : "Mark task complete"
      );


      /* CONTENT */

      const content =
        document.createElement(
          "div"
        );

      content.className =
        "task-content";


      if (
        editingTaskId ===
        task.id
      ) {

        const editInput =
          document.createElement(
            "input"
          );

        editInput.className =
          "edit-input";

        editInput.type =
          "text";

        editInput.value =
          task.title;

        editInput.maxLength =
          90;

        editInput.setAttribute(
          "aria-label",
          "Edit task name"
        );

        content.appendChild(
          editInput
        );


        requestAnimationFrame(
          () => {

            editInput.focus();

            editInput.select();

          }
        );

      } else {

        const title =
          document.createElement(
            "span"
          );

        title.className =
          "task-title";

        title.textContent =
          task.title;

        content.appendChild(
          title
        );

      }


      /* META */

      const meta =
        document.createElement(
          "div"
        );

      meta.className =
        "task-meta";


      const priority =
        document.createElement(
          "span"
        );

      priority.className =
        `priority ${priorityClass}`;

      priority.textContent =
        priorityValue;


      const time =
        document.createElement(
          "span"
        );

      time.textContent =
        `Added ${formatTime(
          task.createdAt
        )}`;


      meta.append(
        priority,
        time
      );

      content.appendChild(
        meta
      );


      /* ACTIONS */

      const actions =
        document.createElement(
          "div"
        );

      actions.className =
        "task-actions";


      const editButton =
        document.createElement(
          "button"
        );

      editButton.className =
        "icon-btn";

      editButton.type =
        "button";

      const isEditing =
        editingTaskId ===
        task.id;

      editButton.title =
        isEditing
          ? "Save task"
          : "Edit task";

      editButton.setAttribute(
        "aria-label",
        editButton.title
      );

      editButton.textContent =
        isEditing
          ? "Save"
          : "Edit";


      const deleteButton =
        document.createElement(
          "button"
        );

      deleteButton.className =
        "icon-btn delete";

      deleteButton.type =
        "button";

      deleteButton.title =
        "Delete task";

      deleteButton.setAttribute(
        "aria-label",
        "Delete task"
      );

      deleteButton.textContent =
        "Del";


      actions.append(
        editButton,
        deleteButton
      );


      item.append(
        checkButton,
        content,
        actions
      );


      taskList.appendChild(
        item
      );

    }
  );


  updateSummary();

  updateEmptyState(
    visibleTasks.length
  );

}


/* =========================================================
   EMPTY STATE
   ========================================================= */

function updateEmptyState(
  visibleCount
) {

  if (!emptyState) {
    return;
  }

  const emptyCopy =
    getEmptyCopy();


  const heading =
    emptyState.querySelector(
      "h3"
    );

  const paragraph =
    emptyState.querySelector(
      "p"
    );


  if (heading) {

    heading.textContent =
      emptyCopy.title;

  }


  if (paragraph) {

    paragraph.textContent =
      emptyCopy.text;

  }


  if (emptyCta) {

    emptyCta.hidden =
      !emptyCopy.showCta;

  }


  emptyState.classList.toggle(
    "show",
    visibleCount === 0
  );

}


/* =========================================================
   SUMMARY
   ========================================================= */

function updateSummary() {

  const total =
    tasks.length;

  const done =
    tasks.filter(
      task =>
        task.completed
    ).length;

  const active =
    total - done;

  const progress =
    total
      ? Math.round(
          (done / total) * 100
        )
      : 0;


  if (totalCount) {

    totalCount.textContent =
      total;

  }

  if (doneCount) {

    doneCount.textContent =
      done;

  }

  if (progressText) {

    progressText.textContent =
      `${progress}%`;

  }

  if (ringValue) {

    ringValue.textContent =
      `${progress}%`;

  }

  if (progressRing) {

    progressRing.style.background =
      `conic-gradient(
        var(--green)
        ${progress * 3.6}deg,
        #e5eee5 0deg
      )`;

  }

  if (progressTitle) {

    progressTitle.textContent =
      getProgressTitle(
        total,
        done,
        active
      );

  }

  if (progressHint) {

    progressHint.textContent =
      getProgressHint(
        total,
        done,
        active
      );

  }

  if (focusMessage) {

    focusMessage.textContent =
      getFocusMessage(
        total,
        done,
        active
      );

  }

  if (clearCompletedBtn) {

    clearCompletedBtn.disabled =
      done === 0;

  }


  updateXPDisplay();

  updateStreakDisplay();

  updateChallengeDisplay();

  updateSharePreview();

}


/* =========================================================
   PROGRESS TEXT
   ========================================================= */

function getProgressTitle(
  total,
  done,
  active
) {

  if (total === 0) {
    return "Ready to begin";
  }

  if (active === 0) {
    return "All done";
  }

  if (done === 0) {
    return "In motion";
  }

  return "Keep going";

}


function getProgressHint(
  total,
  done,
  active
) {

  if (total === 0) {

    return "Add your first task and build momentum.";

  }

  if (active === 0) {

    return "Everything on your list is complete.";

  }

  if (done === 0) {

    return `${active} task${
      active === 1
        ? ""
        : "s"
    } ready to start.`;

  }

  return `${active} active, ${done} completed.`;

}


function getFocusMessage(
  total,
  done,
  active
) {

  if (total === 0) {

    return "Start with one small task.";

  }

  if (active === 0) {

    return "Great finish today.";

  }

  return `${active} task${
    active === 1
      ? ""
      : "s"
  } left for today.`;

}


/* =========================================================
   EDIT TASK
   ========================================================= */

function finishEditing(
  task,
  value
) {

  const updatedTitle =
    value.trim();


  if (!updatedTitle) {

    showToast(
      "Task name cannot be empty"
    );

    editingTaskId =
      null;

    renderTasks();

    return;

  }


  task.title =
    updatedTitle;

  editingTaskId =
    null;

  saveTasks();

  renderTasks();

  showToast(
    "Task updated"
  );

}


/* =========================================================
   SORT
   ========================================================= */

function compareTasksByPriority(
  a,
  b,
  direction
) {

  const firstPriority =
    PRIORITY_ORDER[
      getTaskPriority(a)
    ] ?? 1;

  const secondPriority =
    PRIORITY_ORDER[
      getTaskPriority(b)
    ] ?? 1;


  const difference =
    firstPriority -
    secondPriority;


  if (difference !== 0) {

    return direction === "high"
      ? difference
      : -difference;

  }


  return (
    new Date(b.createdAt) -
    new Date(a.createdAt)
  );

}


function updateSortButton() {

  if (!sortBtn) {
    return;
  }

  const label =
    prioritySortDirection === "high"
      ? "High to Low"
      : "Low to High";


  sortBtn.innerHTML =
    `Sort: <strong>${label}</strong>`;

}


function sortTasks() {

  tasks.sort(
    (a, b) =>
      compareTasksByPriority(
        a,
        b,
        prioritySortDirection
      )
  );


  saveTasks();

  renderTasks();

  showToast(
    prioritySortDirection === "high"
      ? "Sorted High to Low"
      : "Sorted Low to High"
  );


  prioritySortDirection =
    prioritySortDirection === "high"
      ? "low"
      : "high";


  updateSortButton();

}


/* =========================================================
   ADD TASK
   ========================================================= */

taskForm?.addEventListener(
  "submit",
  event => {

    event.preventDefault();


    const title =
      taskInput.value.trim();


    if (!title) {

      showToast(
        "Please enter a task"
      );

      taskInput.focus();

      return;

    }


    const priority =
      priorityInput?.value ||
      "Normal";


    tasks.unshift(
      createTask(
        title,
        priority
      )
    );


    saveTasks();

    renderTasks();

    taskForm.reset();


    if (priorityInput) {

      priorityInput.value =
        "Normal";

    }


    taskInput.focus();

    showToast(
      "Task added"
    );

  }
);


/* =========================================================
   EDIT KEYBOARD
   ========================================================= */

taskList?.addEventListener(
  "keydown",
  event => {

    if (
      !event.target.classList.contains(
        "edit-input"
      )
    ) {

      return;

    }


    const item =
      event.target.closest(
        ".task-item"
      );


    const task =
      tasks.find(
        entry =>
          entry.id ===
          item?.dataset.id
      );


    if (!task) {
      return;
    }


    if (
      event.key ===
      "Enter"
    ) {

      event.preventDefault();

      finishEditing(
        task,
        event.target.value
      );

    }


    if (
      event.key ===
      "Escape"
    ) {

      editingTaskId =
        null;

      renderTasks();

    }

  }
);


/* =========================================================
   TASK ACTIONS
   ========================================================= */

taskList?.addEventListener(
  "click",
  event => {

    const item =
      event.target.closest(
        ".task-item"
      );


    if (!item) {
      return;
    }


    const task =
      tasks.find(
        entry =>
          entry.id ===
          item.dataset.id
      );


    if (!task) {
      return;
    }


    /* =====================================================
       COMPLETE / UNCOMPLETE
       ===================================================== */

    if (
      event.target.classList.contains(
        "task-check"
      )
    ) {

      const wasCompleted =
        Boolean(
          task.completed
        );


      /* ===================================================
         COMPLETE TASK
         =================================================== */

      if (!wasCompleted) {

        task.completed =
          true;

        task.completedAt =
          new Date().toISOString();


        /* TASK XP */

        changeXP(
          TASK_XP
        );


        /* =================================================
           DAILY CHALLENGE COUNT
           
           THIS IS THE IMPORTANT FIX.
           
           Every newly completed task today adds 1
           to the daily challenge counter.
           ================================================= */

        const oldChallengeCount =
          getChallengeCount();


        if (
          oldChallengeCount <
          DAILY_CHALLENGE_TARGET
        ) {

          saveChallengeCount(
            oldChallengeCount + 1
          );

        }


        /* CHALLENGE REWARD */

        const challengeResult =
          syncChallengeReward();


        /* STREAK */

        syncStreak();


        /* SAVE */

        saveTasks();

        renderTasks();


        if (
          challengeResult ===
          "awarded"
        ) {

          showToast(
            `+${TASK_XP} XP +${CHALLENGE_XP} XP Challenge`
          );

        } else {

          showToast(
            `+${TASK_XP} XP`
          );

        }


        return;

      }


      /* ===================================================
         UNCOMPLETE TASK
         =================================================== */

      task.completed =
        false;

      task.completedAt =
        null;


      /* REMOVE TASK XP */

      changeXP(
        -TASK_XP
      );


      /* =================================================
         DECREASE TODAY'S CHALLENGE COUNT
         ================================================= */

      const currentChallengeCount =
        getChallengeCount();


      if (
        currentChallengeCount > 0
      ) {

        saveChallengeCount(
          currentChallengeCount - 1
        );

      }


      /* CHALLENGE REWARD */

      const challengeResult =
        syncChallengeReward();


      /* STREAK */

      syncStreak();


      /* SAVE */

      saveTasks();

      renderTasks();


      if (
        challengeResult ===
        "removed"
      ) {

        showToast(
          `-${TASK_XP} XP, challenge bonus removed`
        );

      } else {

        showToast(
          `-${TASK_XP} XP`
        );

      }


      return;

    }


    /* =====================================================
       DELETE TASK
       ===================================================== */

    if (
      event.target.classList.contains(
        "delete"
      )
    ) {

      const wasCompleted =
        Boolean(
          task.completed
        );


      /*
       * If completed today, reduce
       * today's challenge count.
       */

      if (
        wasCompleted &&
        task.completedAt
      ) {

        const completedDate =
          new Date(
            task.completedAt
          );


        if (
          !Number.isNaN(
            completedDate.getTime()
          ) &&
          getDateKey(
            completedDate
          ) ===
            getDateKey()
        ) {

          const currentChallengeCount =
            getChallengeCount();


          if (
            currentChallengeCount > 0
          ) {

            saveChallengeCount(
              currentChallengeCount - 1
            );

          }

        }

      }


      /*
       * Remove task XP.
       */

      if (wasCompleted) {

        changeXP(
          -TASK_XP
        );

      }


      tasks =
        tasks.filter(
          entry =>
            entry.id !==
            task.id
        );


      if (
        editingTaskId ===
        task.id
      ) {

        editingTaskId =
          null;

      }


      /*
       * Sync challenge.
       */

      const challengeResult =
        syncChallengeReward();


      syncStreak();


      saveTasks();

      renderTasks();


      if (
        wasCompleted &&
        challengeResult ===
          "removed"
      ) {

        showToast(
          `Task deleted. -${TASK_XP} XP, challenge bonus removed`
        );

      } else if (
        wasCompleted
      ) {

        showToast(
          `Task deleted. -${TASK_XP} XP`
        );

      } else {

        showToast(
          "Task deleted"
        );

      }


      return;

    }


    /* =====================================================
       EDIT TASK
       ===================================================== */

    if (
      event.target.getAttribute(
        "aria-label"
      ) === "Edit task"
    ) {

      editingTaskId =
        task.id;

      renderTasks();

      return;

    }


    /* =====================================================
       SAVE EDIT
       ===================================================== */

    if (
      event.target.getAttribute(
        "aria-label"
      ) === "Save task"
    ) {

      const editInput =
        item.querySelector(
          ".edit-input"
        );


      if (editInput) {

        finishEditing(
          task,
          editInput.value
        );

      }

    }

  }
);


/* =========================================================
   EDIT FOCUS OUT
   ========================================================= */

taskList?.addEventListener(
  "focusout",
  event => {

    if (
      !event.target.classList.contains(
        "edit-input"
      )
    ) {

      return;

    }


    const nextElement =
      event.relatedTarget;


    if (
      nextElement?.getAttribute(
        "aria-label"
      ) === "Save task"
    ) {

      return;

    }


    const item =
      event.target.closest(
        ".task-item"
      );


    const task =
      tasks.find(
        entry =>
          entry.id ===
          item?.dataset.id
      );


    if (task) {

      finishEditing(
        task,
        event.target.value
      );

    }

  }
);


/* =========================================================
   FILTERS
   ========================================================= */

filterButtons.forEach(
  button => {

    button.addEventListener(
      "click",
      () => {

        currentFilter =
          button.dataset.filter;


        filterButtons.forEach(
          filterButton =>
            filterButton.classList.remove(
              "active"
            )
        );


        button.classList.add(
          "active"
        );


        renderTasks();

      }
    );

  }
);


/* =========================================================
   CLEAR COMPLETED
   =========================================================
   
   Clear Done only removes completed tasks.
   
   It does NOT:
   - remove task XP
   - remove timer XP
   - remove earned challenge XP
   - reduce streak
   - reduce challenge count
   
   This preserves already-earned rewards.
   ========================================================= */

clearCompletedBtn?.addEventListener(
  "click",
  () => {

    const completedCount =
      tasks.filter(
        task =>
          task.completed
      ).length;


    if (!completedCount) {
      return;
    }


    tasks =
      tasks.filter(
        task =>
          !task.completed
      );


    saveTasks();

    renderTasks();


    showToast(
      `${completedCount} completed task${
        completedCount === 1
          ? ""
          : "s"
      } cleared`
    );

  }
);


/* =========================================================
   EMPTY CTA
   ========================================================= */

emptyCta?.addEventListener(
  "click",
  () => {

    taskInput?.focus();

  }
);


/* =========================================================
   SORT BUTTON
   ========================================================= */

sortBtn?.addEventListener(
  "click",
  sortTasks
);


/* =========================================================
   XP / LEVEL
   ========================================================= */

function getLevel() {

  return (
    Math.floor(
      xp / 100
    ) + 1
  );

}


function getLevelProgress() {

  return xp % 100;

}


function getLevelName(
  level
) {

  if (level >= 10) {

    return "Focus Master";

  }

  if (level >= 5) {

    return "Momentum Builder";

  }

  if (level >= 3) {

    return "Task Tamer";

  }

  return "Focused Starter";

}


function updateXPDisplay() {

  const level =
    getLevel();

  const currentProgress =
    getLevelProgress();


  if (xpCount) {

    xpCount.textContent =
      xp;

  }

  if (levelLabel) {

    levelLabel.textContent =
      `Level ${level}`;

  }

  if (levelName) {

    levelName.textContent =
      getLevelName(
        level
      );

  }

  if (levelProgress) {

    levelProgress.textContent =
      100 - currentProgress;

  }

  if (levelBar) {

    levelBar.style.width =
      `${currentProgress}%`;

  }

}


/* =========================================================
   STREAK
   ========================================================= */

function getCompletionDates() {

  const dates =
    new Set();


  tasks.forEach(
    task => {

      if (
        task.completed &&
        task.completedAt
      ) {

        const date =
          new Date(
            task.completedAt
          );


        if (
          !Number.isNaN(
            date.getTime()
          )
        ) {

          dates.add(
            getDateKey(
              date
            )
          );

        }

      }

    }
  );


  return dates;

}


function calculateStreak() {

  const completionDates =
    getCompletionDates();


  const today =
    getDateKey();


  if (
    !completionDates.has(
      today
    )
  ) {

    return 0;

  }


  let currentDate =
    new Date();

  let count =
    0;


  while (true) {

    const key =
      getDateKey(
        currentDate
      );


    if (
      !completionDates.has(
        key
      )
    ) {

      break;

    }


    count += 1;


    currentDate.setDate(
      currentDate.getDate() - 1
    );

  }


  return count;

}


function syncStreak() {

  streak =
    calculateStreak();


  saveStreak();


  const today =
    getDateKey();


  if (streak > 0) {

    localStorage.setItem(
      LAST_COMPLETED_KEY,
      today
    );

  } else {

    localStorage.removeItem(
      LAST_COMPLETED_KEY
    );

  }

}


function updateStreak() {

  syncStreak();

}


function updateStreakDisplay() {

  if (streakCount) {

    streakCount.textContent =
      streak;

  }

  if (shareStreak) {

    shareStreak.textContent =
      streak;

  }

}


/* =========================================================
   DAILY CHALLENGE COUNT
   ========================================================= */

/*
 * IMPORTANT:
 *
 * Challenge count is stored separately from the task list.
 *
 * This means:
 *
 * Complete task
 *      -> count +1
 *
 * Uncomplete task
 *      -> count -1
 *
 * Clear Done
 *      -> count stays
 *
 * New day
 *      -> count becomes 0
 *
 * This prevents Clear Done from destroying
 * today's already-earned challenge progress.
 */

function getChallengeCount() {

  const today =
    getDateKey();


  const savedDate =
    localStorage.getItem(
      CHALLENGE_KEY
    );


  /*
   * New day = fresh challenge.
   */

  if (
    savedDate !==
    today
  ) {

    return 0;

  }


  return (
    Number(
      localStorage.getItem(
        CHALLENGE_COUNT_KEY
      )
    ) || 0
  );

}


function saveChallengeCount(
  count
) {

  localStorage.setItem(
    CHALLENGE_KEY,
    getDateKey()
  );


  localStorage.setItem(
    CHALLENGE_COUNT_KEY,
    String(
      Math.min(
        Math.max(
          0,
          count
        ),
        DAILY_CHALLENGE_TARGET
      )
    )
  );

}


/* =========================================================
   TODAY'S CHALLENGE COUNT
   ========================================================= */

function getTodayCompletedTaskCount() {

  return getChallengeCount();

}


/* =========================================================
   DAILY CHALLENGE DISPLAY
   ========================================================= */

function updateChallengeDisplay() {

  const todayDone =
    getTodayCompletedTaskCount();


  const challengeDone =
    Math.min(
      todayDone,
      DAILY_CHALLENGE_TARGET
    );


  if (challengeBar) {

    challengeBar.style.width =
      `${
        (
          challengeDone /
          DAILY_CHALLENGE_TARGET
        ) * 100
      }%`;

  }


  if (challengeCount) {

    challengeCount.textContent =
      `${challengeDone} / ${DAILY_CHALLENGE_TARGET}`;

  }


  if (challengeReward) {

    challengeReward.textContent =
      challengeDone >=
      DAILY_CHALLENGE_TARGET
        ? "Complete"
        : "+50 XP";

  }

}


/* =========================================================
   CHALLENGE REWARD
   ========================================================= */

function syncChallengeReward() {

  const today =
    getDateKey();


  const todayDone =
    getChallengeCount();


  const qualifies =
    todayDone >=
    DAILY_CHALLENGE_TARGET;


  let rewardedDate =
    localStorage.getItem(
      CHALLENGE_REWARD_KEY
    );


  /*
   * NEW DAY
   *
   * Yesterday's reward remains earned.
   * We only reset the reward marker for today's challenge.
   */

  if (
    rewardedDate &&
    rewardedDate !== today
  ) {

    localStorage.removeItem(
      CHALLENGE_REWARD_KEY
    );

    rewardedDate =
      null;

  }


  /* =======================================================
     QUALIFIED — 5 / 5
     ======================================================= */

  if (qualifies) {

    if (
      rewardedDate !==
      today
    ) {

      changeXP(
        CHALLENGE_XP
      );


      localStorage.setItem(
        CHALLENGE_REWARD_KEY,
        today
      );


      return "awarded";

    }


    return "already-awarded";

  }


  /* =======================================================
     BELOW 5
     ======================================================= */

  if (
    rewardedDate ===
    today
  ) {

    changeXP(
      -CHALLENGE_XP
    );


    localStorage.removeItem(
      CHALLENGE_REWARD_KEY
    );


    return "removed";

  }


  return "unchanged";

}


/* =========================================================
   BACKWARDS COMPATIBILITY
   ========================================================= */

function maybeAwardChallenge() {

  return (
    syncChallengeReward() ===
    "awarded"
  );

}


/* =========================================================
   TIMER DISPLAY
   ========================================================= */

function updateTimerDisplay() {

  const minutes =
    Math.floor(
      timerSeconds / 60
    );

  const seconds =
    timerSeconds % 60;


  const formatted =
    `${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(
      2,
      "0"
    )}`;


  if (timerDisplay) {

    timerDisplay.textContent =
      formatted;

  }

}


/* =========================================================
   TIMER BUTTON STATE
   ========================================================= */

function setTimerRunning(
  isRunning
) {

  if (startTimerBtn) {

    startTimerBtn.textContent =
      "";

    startTimerBtn.classList.toggle(
      "is-running",
      isRunning
    );


    startTimerBtn.setAttribute(
      "aria-label",
      isRunning
        ? "Pause timer"
        : "Start timer"
    );


    startTimerBtn.title =
      isRunning
        ? "Pause timer"
        : "Start timer";

  }


  if (timerStatus) {

    timerStatus.textContent =
      isRunning
        ? "Stay focused."
        : getTimerIdleText();

  }


  const timerCard =
    timerDisplay?.closest(
      ".timer-card"
    );


  if (timerCard) {

    timerCard.classList.toggle(
      "is-running",
      isRunning
    );

  }

}


function getTimerIdleText() {

  if (timerStarted) {

    return "Paused. Pick it back up.";

  }

  return "Let's focus!";

}


/* =========================================================
   START / PAUSE TIMER
   ========================================================= */

function startTimer() {

  if (timerInterval) {

    stopTimer();

    return;

  }


  if (
    timerSeconds <= 0
  ) {

    timerSeconds =
      FOCUS_DURATION;

    updateTimerDisplay();

  }


  timerStarted =
    true;


  setTimerRunning(
    true
  );


  timerInterval =
    setInterval(
      () => {

        if (
          timerSeconds <= 1
        ) {

          timerSeconds =
            0;

          updateTimerDisplay();

          completeTimer();

          return;

        }


        timerSeconds -=
          1;

        updateTimerDisplay();

      },
      1000
    );

}


/* =========================================================
   STOP TIMER
   ========================================================= */

function stopTimer() {

  if (timerInterval) {

    clearInterval(
      timerInterval
    );

    timerInterval =
      null;

  }


  setTimerRunning(
    false
  );

}


/* =========================================================
   COMPLETE FOCUS SESSION
   ========================================================= */

function completeTimer() {

  stopTimer();


  timerSeconds =
    FOCUS_DURATION;


  timerStarted =
    false;


  changeXP(
    TIMER_XP
  );


  updateXPDisplay();

  updateTimerDisplay();


  if (timerStatus) {

    timerStatus.textContent =
      `Session complete. +${TIMER_XP} XP`;

  }


  showToast(
    `Focus session complete. +${TIMER_XP} XP`
  );

}


/* =========================================================
   RESET TIMER
   ========================================================= */

function resetTimer() {

  stopTimer();


  timerSeconds =
    FOCUS_DURATION;

  timerStarted =
    false;


  updateTimerDisplay();


  if (timerStatus) {

    timerStatus.textContent =
      "Let's focus!";

  }

}


/* =========================================================
   SKIP ONE MINUTE
   ========================================================= */

function skipTimer() {

  if (
    timerSeconds <= 60
  ) {

    timerSeconds =
      1;

  } else {

    timerSeconds -=
      60;

  }


  updateTimerDisplay();


  if (timerStatus) {

    timerStatus.textContent =
      timerInterval
        ? "Skipped 1 minute. Keep going."
        : "Skipped 1 minute.";

  }


  showToast(
    "Skipped 1 minute"
  );

}


/* =========================================================
   TIMER EVENTS
   ========================================================= */

startTimerBtn?.addEventListener(
  "click",
  startTimer
);

resetTimerBtn?.addEventListener(
  "click",
  resetTimer
);

skipTimerBtn?.addEventListener(
  "click",
  skipTimer
);


/* =========================================================
   THEME
   ========================================================= */

function setupTheme() {

  const savedTheme =
    localStorage.getItem(
      THEME_KEY
    );


  if (
    savedTheme ===
    "dark"
  ) {

    document.body.classList.add(
      "dark"
    );

  }


  updateThemeButton();

}


function updateThemeButton() {

  if (!themeToggle) {
    return;
  }


  const isDark =
    document.body.classList.contains(
      "dark"
    );


  const label =
    themeToggle.querySelector(
      "span:not(.toggle)"
    );


  const knob =
    themeToggle.querySelector(
      ".toggle i"
    );


  if (label) {

    label.textContent =
      isDark
        ? "Dark Mode"
        : "Light Mode";

  }


  if (knob) {

    knob.style.transform =
      isDark
        ? "translateX(16px)"
        : "translateX(0)";

  }

}


themeToggle?.addEventListener(
  "click",
  () => {

    document.body.classList.toggle(
      "dark"
    );


    localStorage.setItem(
      THEME_KEY,
      document.body.classList.contains(
        "dark"
      )
        ? "dark"
        : "light"
    );


    updateThemeButton();

  }
);


/* =========================================================
   SHARE
   ========================================================= */

function getShareMessage() {

  const completed =
    tasks.filter(
      task =>
        task.completed
    ).length;


  const total =
    tasks.length;


  const progress =
    total
      ? Math.round(
          (completed / total) *
          100
        )
      : 0;


  return (
    `My FocusList progress today: ` +
    `${completed}/${total} tasks completed, ` +
    `${progress}% done, ` +
    `${xp} XP.`
  );

}


function updateSharePreview() {

  const completed =
    tasks.filter(
      task =>
        task.completed
    ).length;


  const total =
    tasks.length;


  const progress =
    total
      ? Math.round(
          (completed / total) *
          100
        )
      : 0;


  if (shareBig) {

    shareBig.textContent =
      `${completed} of ${total} tasks`;

  }


  if (shareDetails) {

    shareDetails.textContent =
      `${progress}% completed - ${xp} XP earned`;

  }


  if (shareStreak) {

    shareStreak.textContent =
      streak;

  }

}


function openShareDialog() {

  updateSharePreview();


  if (
    shareDialog &&
    typeof shareDialog.showModal ===
      "function"
  ) {

    shareDialog.showModal();

    return;

  }


  copyShareText();

}


function closeShareDialog() {

  if (
    shareDialog &&
    shareDialog.open
  ) {

    shareDialog.close();

  }

}


function copyShareText() {

  const message =
    getShareMessage();


  if (
    navigator.clipboard &&
    window.isSecureContext
  ) {

    navigator.clipboard
      .writeText(
        message
      )
      .then(
        () => {

          showToast(
            "Progress copied"
          );

        }
      )
      .catch(
        () => {

          fallbackCopyText(
            message
          );

        }
      );

  } else {

    fallbackCopyText(
      message
    );

  }

}


function fallbackCopyText(
  message
) {

  const copyArea =
    document.createElement(
      "textarea"
    );


  copyArea.value =
    message;

  copyArea.setAttribute(
    "readonly",
    ""
  );


  copyArea.style.position =
    "fixed";

  copyArea.style.left =
    "-9999px";


  document.body.appendChild(
    copyArea
  );


  copyArea.select();


  try {

    document.execCommand(
      "copy"
    );

    showToast(
      "Progress copied"
    );

  } catch {

    showToast(
      message
    );

  }


  copyArea.remove();

}


/* =========================================================
   SHARE EVENTS
   ========================================================= */

shareBtn?.addEventListener(
  "click",
  openShareDialog
);

closeDialog?.addEventListener(
  "click",
  closeShareDialog
);

copyProgress?.addEventListener(
  "click",
  copyShareText
);

shareDialog?.addEventListener(
  "click",
  event => {

    if (
      event.target ===
      shareDialog
    ) {

      closeShareDialog();

    }

  }
);


/* =========================================================
   DATA CONSISTENCY
   ========================================================= */

function synchronizeAppState() {

  /*
   * Streak is calculated from actual
   * task completion dates.
   */

  syncStreak();


  /*
   * Challenge is calculated from
   * the stored daily challenge count.
   *
   * We do NOT rebuild it from tasks,
   * because Clear Done intentionally
   * preserves earned challenge progress.
   */

  syncChallengeReward();


  saveTasks();

}


/* =========================================================
   INITIALIZE APP
   ========================================================= */

setupTheme();

updateSortButton();

updateTimerDisplay();

setTimerRunning(
  false
);

synchronizeAppState();

renderTasks();

updateGreeting();

/* =========================================================
   TIME-BASED GREETING
   ========================================================= */

function updateGreeting() {

  const greetingElement =
    document.getElementById("greeting");

  if (!greetingElement) {
    return;
  }

  const hour =
    new Date().getHours();

  let greeting;

  if (hour >= 5 && hour < 12) {

    greeting = "Good Morning 👋";

  } else if (hour >= 12 && hour < 17) {

    greeting = "Good Afternoon 👋";

  } else {

    greeting = "Good Evening 👋";

  }

  greetingElement.textContent =
    greeting;

}
