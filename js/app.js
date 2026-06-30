//app.js
//Punto de entrada de la app. Mantiene el estado de memoria, reacciona a los eventos del usuario y orquesta los demás módulos.

import { getTasks, saveTasks, saveTheme, getTheme } from "./storage.js";
import { applyFilters, searchTasks, sortTasks } from "./filters.js";
import { createTask, updateTask, deleteTask, toggleComplete, reorderTasks } from "./tasks.js";
import { computeStats } from "./stats.js";
import { 
    renderTaskList,
    openModal, 
    closeModal, 
    getFormData,
    showToast,
    renderStats
} from "./ui.js";

let tasks = getTasks();

let uiState = {
    search: "",
    category: "all",
    status: "all",
    priority: "all",
    sortBy: "date-desc"
}

// ===== RENDER PRINCIPAL =====

function render() {

    let visibleTasks = applyFilters(tasks, uiState);
    visibleTasks = searchTasks(visibleTasks, uiState.search);
    visibleTasks = sortTasks(visibleTasks, uiState.sortBy);

    renderTaskList(visibleTasks, {
        onToggleComplete: handleToggleComplete,
        onEdit: handleEdit,
        onDelete: handleDelete,
    });

    renderStats(computeStats(tasks));
    
}

function persistAndRender() {
    saveTasks(tasks);
    render();
}

// ===== HANDLERS DE TAREAS =====

function handleToggleComplete(id) {
    tasks = toggleComplete(tasks, id);
    persistAndRender();
}

function handleEdit(task) {
    openModal(task);
}

function handleDelete(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const confirmed = confirm(`Delete the task "${task.title}"? This action cannot be undone.`);
    if(!confirmed) return;

    tasks = deleteTask(tasks, id);
    persistAndRender();
    showToast("Task deleted");
}

//====== BÚSQUEDA, FILTROS Y ORDEN =====

document.getElementById("search-input").addEventListener("input", (event) => {
    uiState.search = event.target.value;
    render();
});

document.getElementById("filter-category").addEventListener("change", (event) => {
    uiState.category = event.target.value;
    render();
});

document.getElementById("filter-priority").addEventListener("change", (event) => {
    uiState.priority = event.target.value;
    render();
})

document.getElementById("filter-status").addEventListener("change", (event) => {
    uiState.status = event.target.value;
    render();
})


document.getElementById("sort-by").addEventListener("change", (event) => {
    uiState.sortBy = event.target.value;
    render();
});

//===== DRAG AND DROP PARA ORDEN MANUAL =====

const taskListEl = document.getElementById("task-list");
let draggedId = null;

taskListEl.addEventListener("dragstart", (event) => {
    const card = event.target.closest(".task-card");
    if (!card) return;

    draggedId = card.dataset.id;
    card.classList.add("dragging");
});

taskListEl.addEventListener("dragend", (event) => {
    const card = event.target.closest(".task-card");
    if (card) card.classList.remove("dragging");
    draggedId = null;
});

taskListEl.addEventListener("dragover", (event) => {
    event.preventDefault();
});

taskListEl.addEventListener("drop", (event) => {
    event.preventDefault();

    const targetCard = event.target.closest(".task-card");
    if (!targetCard || !draggedId) return;

    const targetId = targetCard.dataset.id;
    if (targetId === draggedId) return;

    tasks = reorderTasks(tasks, draggedId, targetId);

    if (uiState.sortBy !== "manual") {
        
        uiState.sortBy = "manual";
        document.getElementById("sort-by").value = "manual";
        showToast("Order changed to manual");
    }

    persistAndRender();
});

//===== EXPORTAR JSON =====

document.getElementById("export-btn").addEventListener("click", () => {
    if (tasks.length === 0) {
        showToast("There are no tasks to export.");
        return;
    }

    const blob = new Blob([JSON.stringify(tasks, null, 2)], {
        type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    const today = new Date().toISOString().split("T")[0];
    link.download = `box-tasks-${today}.json`;

    link.click();
    URL.revokeObjectURL(url);

    showToast("Exported Tasks");
});

//===== FORMULARIO (CREAR / EDITAR) TAREAS =====

const form = document.getElementById("task-form")

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = getFormData();

    if(!data.title.trim()) {
        showToast("The title is mandatory");
        return;
    }
    
    if (data.id) {
        tasks = updateTask(tasks, data.id, data);
        showToast("Task updated");
    } else {
        tasks = createTask(tasks, data);
        showToast("Task created");
    }

    closeModal();
    persistAndRender();
})

document.getElementById("add-task-btn").addEventListener("click", () => {
  openModal();
});

document.getElementById("cancel-btn").addEventListener("click", () => {
    closeModal();
})

//Cerrar modal si se hace click fuera de él.
document.getElementById("task-modal").addEventListener("click", (event) => {
    if(event.target.id === "task-modal") closeModal();
});

//Cerrar modal con la tecla ESC
document.addEventListener("keydown", (event) => {
    const modal = document.getElementById("task-modal");
    if (event.key === "Escape" && !modal.hidden) closeModal();
});


//=====  FUNCIÓN MODO OSCURO ======

const themeToggleBtn = document.getElementById("theme-toggle");
const icon = themeToggleBtn.querySelector("i");

const savedTheme = getTheme();

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "dark") {
        icon.classList.replace("bi-sun-fill", "bi-moon-fill");
    } else {
        icon.classList.replace("bi-moon-fill", "bi-sun-fill");
    }
    saveTheme(theme);
}

themeToggleBtn.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");

    const nextTheme =
        currentTheme === "dark"
        ? "light"
        : "dark";

    applyTheme(nextTheme);

});

if (savedTheme) {
    applyTheme(savedTheme);
}

render();


