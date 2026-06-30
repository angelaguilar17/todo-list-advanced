//ui.js
//Lee datos del DOM y actualiza elementos visuales.
//Funciones relacionadas con la interfaz de usuario.

const taskListEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");

const CATEGORY_TAB = {
    work: "WOR",
    study: "STU",
    personal: "PER",
    other: "OTH",
};

const CATEGORY_LABELS = {
    work: "Work",
    study: "Study",
    personal: "Personal",
    other: "Other",
};

const PRIORITY_LABELS = {
    high: "High",
    medium: "Medium",
    low: "Low",
};

const PRIORITY_COLOR = {
    high: "var(--clay)",
    medium: "var(--mustard)",
    low: "var(--slate)",
}

/**
 * Devuelve un texto legible para la fecha límite.
 */

function getDueInfo (dueDate) {
    if(!dueDate) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(dueDate + "T00:00:00");
    const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));

    const formatted = due.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
    });

    if (diffDays < 0) return { text: `It expired ${formatted}`, state: "overdue" };
    if (diffDays === 0) return { text: "Expired today", state: "today" };
    return { text: `Expires on the ${formatted}`, state: "future" };
}

/** 
 * Construye elemento <li> de una tarea. 
 */

function buildTaskCard(task, handlers) {
    const li = document.createElement("li");
    li.className = "task-card";
    li.dataset.id = task.id;
    li.dataset.category = task.category;
    li.dataset.tab = CATEGORY_TAB[task.category] || "OTH";
    li.draggable = true;

    if(task.status === "completed") {
        li.classList.add("completed");
    }

    // ---- Cabecera: título + acciones ----
    const main = document.createElement("div");
    main.className = "task-main";

    const titleBlock = document.createElement("div");

    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;
    titleBlock.appendChild(title);

    if(task.description) {
        const description = document.createElement("p");
        description.className = "task-description";
        description.textContent = task.description;
        titleBlock.appendChild(description);
    }

    main.appendChild(titleBlock);
    // ----- Acciones: completar, editar, borrar. -----
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const completeBtn = document.createElement("button");
    completeBtn.setAttribute("aria-label", "Mark as complete");
    completeBtn.title = "Mark as complete";
    completeBtn.innerHTML = "✓";
    if (task.status === "completed") completeBtn.classList.add("is-done");
    completeBtn.addEventListener("click", () => handlers.onToggleComplete(task.id));
    
    const editBtn = document.createElement("button");
    editBtn.setAttribute("aria-label", "Edit task");
    editBtn.title = "Edit task";
    editBtn.innerHTML = "✎";
    editBtn.addEventListener("click", () => handlers.onEdit(task));

    const deleteBtn = document.createElement("button");
    deleteBtn.setAttribute("aria-label", "Delete task");
    deleteBtn.innerHTML = "✕";
    deleteBtn.addEventListener("click", () => handlers.onDelete(task.id));

    actions.append(completeBtn, editBtn, deleteBtn);
    main.appendChild(actions);
    li.appendChild(main);

    // ----- Meta: categoria, prioridad, estado, fecha -----

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "badge badge-status";
    categoryBadge.textContent = CATEGORY_LABELS[task.category] || task.category;
    meta.appendChild(categoryBadge);

    const priorityBadge = document.createElement("span");
    priorityBadge.className = `badge badge-priority-${task.priority}`;
    priorityBadge.innerHTML = `<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${PRIORITY_COLOR[task.priority]}"></span> ${PRIORITY_LABELS[task.priority]}`;
    meta.appendChild(priorityBadge);

    const statusBadge = document.createElement("span");
    statusBadge.className = "badge badge-status";
    statusBadge.textContent = task.status;
    meta.appendChild(statusBadge);

    const dueInfo = getDueInfo(task.dueDate);
    if(dueInfo) {
        const dueBadge = document.createElement("span");
        dueBadge.className = `badge badge-due ${dueInfo.state === "overdue" ? "overdue" : ""} ${dueInfo.state === "today" ? "today" : ""}`;
        dueBadge.textContent = dueInfo.text;
        meta.appendChild(dueBadge);
    }

    li.appendChild(meta);

    return li;
}

/**
 * Muestra la lista completa de tareas.
 */

export function renderTaskList(tasks, handlers) {
    taskListEl.innerHTML = "";

    if (tasks.length === 0) {
        emptyStateEl.hidden = false;
        return;
    }

    emptyStateEl.hidden = true;

    const fragment = document.createDocumentFragment();
    tasks.forEach((task) => fragment.appendChild(buildTaskCard(task, handlers)));
    taskListEl.appendChild(fragment);
}

/**
 * Actualiza el panel de estadísticas con los números calculados por stats.js
 */

export function renderStats(stats) {
    document.getElementById("stat-total").textContent = stats.total;
    document.getElementById("stat-completed").textContent = stats.completed;
    document.getElementById("stat-pending").textContent = stats.pending;
    document.getElementById("stat-rate").textContent = `${stats.rate}%`;
    document.getElementById("progress-fill").style.width = `${stats.rate}%`;

    renderStatsList("stats-category", stats.byCategory, CATEGORY_LABELS, {
        work: "var(--slate)",
        study: "var(--moss)",
        personal: "var(--clay)",
        other: "var(--mustard)",
    });

    renderStatsList("stats-priority", stats.byPriority, PRIORITY_LABELS, PRIORITY_COLOR);
}

function renderStatsList(containerId, data, labels, color) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    Object.entries(data).forEach(([key, count]) => {
        const li = document.createElement("li");

        const left = document.createElement("span");
        left.innerHTML = `<span class="dot" style="background:${color[key]}"></span>${labels[key]}`;

        const right = document.createElement("span");

        right.className = "count";
        right.textContent = count;

        li.append(left, right);
        container.appendChild(li);
    })
}
/* ===== MODAL ===== */

const modalOverlay = document.getElementById("task-modal");
const modalTitle = document.getElementById("modal-title");
const form = document.getElementById("task-form");

/** Abre el modal.*/

export function openModal(task = null) {
    form.reset();

    if (task) {
        modalTitle.textContent = "Edit task";
        document.getElementById("task-id").value = task.id;
        document.getElementById("task-title").value = task.title;
        document.getElementById("task-description").value = task.description;
        document.getElementById("task-category").value = task.category;
        document.getElementById("task-priority").value = task.priority;
        document.getElementById("task-due-date").value = task.dueDate || "";
        document.getElementById("task-status").value = task.status;
    } else {
        modalTitle.textContent = "New task";
        document.getElementById("task-id").value = "";
        document.getElementById("task-status").value = "pending";
    }

    modalOverlay.hidden = false;
    document.getElementById("task-title").focus();
}

export function closeModal() {
    modalOverlay.hidden = true;
}

/** Lee valores actuales del formulario y los devuelve
 * como un objeto listo para createTask / updateTask
 */

export function getFormData() {
    return {
        id: document.getElementById("task-id").value || null,
        title: document.getElementById("task-title").value,
        description: document.getElementById("task-description").value,
        category: document.getElementById("task-category").value,
        priority: document.getElementById("task-priority").value,
        dueDate: document.getElementById("task-due-date").value,
        status: document.getElementById("task-status").value,
    };
}

/**
 * Notificación interna.
 */

const toastEl = document.getElementById("toast");
let toastTimeout;

export function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;

    clearTimeout = setTimeout(() => {
        toastEl.hidden = true;
    }, 2500);
}