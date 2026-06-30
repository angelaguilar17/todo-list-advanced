//filters.js
//Funciones para filtrar la información. 

/**
 * Filtra por categoría, estado y prioridad al mismo tiempo. 
 */
export function applyFilters(tasks, filters) {
    return tasks.filter((task) => {
        const matchesCategory = 
            filters.category === "all" || task.category === filters.category;
        const matchesStatus =
            filters.status === "all" || task.status === filters.status;
        const matchesPriority = 
            filters.priority === "all" || task.priority === filters.priority;
        return matchesCategory && matchesStatus && matchesPriority;
    });
}

/**
 * Busca coincidencias de texto en el título o la descripción
 */

export function searchTasks(tasks, query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return tasks;

    return tasks.filter((task) => {
        const haystack = `${task.title} ${task.description}`.toLowerCase();
        return haystack.includes(normalized);
    })
}

// Orden de prioridades para poder comprarlas numéricamente.
const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };

/**
 * Ordena el arreglo según el criterio elegigo.
 */

export function sortTasks(tasks, sortBy) {
    const sorted = [...tasks];

    switch (sortBy) {
        case "date-asc":
            return sorted.sort((a, b) => compareDates(a.dueDate, b.dueDate, "asc"));
        case "date-desc":
            return sorted.sort((a, b) => compareDates(a.dueDate, b.dueDate, "desc"));
        case "priority":
            return sorted.sort(
                (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
            );
        case "created":
            return sorted.sort(
                (a, b) => new Date(b.createAt) - new Date(a.createAt)
            );
        case "manual":
            default:
                return sorted;
        
    }
}

/**
 * Compara dos fechas para ordenar.
 */

function compareDates(dateA, dateB, direction) {
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;

    const diff = new Date(dateA) - new Date(dateB);
    return direction === "asc" ? diff : -diff;
}