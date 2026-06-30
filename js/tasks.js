//tasks.js
//Lógica de las tareas: crear, eliminar, editar, completar, reordenar.

/**
 * Genera un ID único usando datos de la fecha + número aleatorio
 */

function generateId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Crea una nueva tarea a partir de los datos del formulario.
 */

export function createTask(tasks, data) {
    const newTask = {
        id: generateId(),
        title: data.title.trim(),
        description: (data.description || "").trim(),
        category: data.category,
        priority: data.priority,
        status: data.status || "pending",
        dueDate: data.dueDate || null,
        createdAt: new Date().toISOString(),
        completedAt: data.status === "completed" ? new Date().toISOString() : null,
    };
    return [newTask, ...tasks];
}

/**
 * Actualiza una tarea existente por id, conservando los campos que no se 
 * modifican.
 */

export function updateTask(tasks, id, data) {
    return tasks.map((task) => {
        if (task.id !== id) return task;
        const wasCompleted = task.status === "completed";
        const isNowCompleted = data.status === "completed";

        return {
            ...task,
            title: data.title.trim(),
            description: (data.description || "").trim(),
            category: data.category,
            priority: data.priority,
            status: data.status,
            dueDate: data.dueDate || null,
            completedAt: isNowCompleted 
                ? task.completedAt || new Date().toISOString()
                : wasCompleted && !isNowCompleted
                ? null
                : task.completedAt,
        };
    });
}

/**
 * Elimina una tarea por id
 */

export function deleteTask(tasks, id) {
    return tasks.filter((task) => task.id !== id);
}

/**
 * Alterna el estado "completed"
 */

export function toggleComplete(tasks, id) {
    return tasks.map((task) => {
        if (task.id !== id) return task;

        const isCompleted = task.status === "completed";
        return {
            ...task,
            status: isCompleted ? "pending" : "completed",
            completedAt: isCompleted ? null : new Date().toISOString(),
        };
    });
}

/**
 * Reordena el array moviendo la tarea
 */

export function reorderTasks(tasks, draggedId, targetId) {
    if (draggedId === targetId) return tasks;

    const tasksCopy = [...tasks];
    const draggedIndex = tasksCopy.findIndex((t) => t.id === draggedId);
    const targetIndex = tasksCopy.findIndex((t) => t.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return tasks;

    const [draggedTask] = tasksCopy.splice(draggedIndex, 1);
    tasksCopy.splice(targetIndex, 0, draggedTask);

    return tasksCopy;
}