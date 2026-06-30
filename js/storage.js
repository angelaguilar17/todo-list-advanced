//storage.js
//Guarda y escribe en LocalStorage.

const TASK_KEY = "box_tasks";
const THEME_KEY = "box_theme";

/**
 * Devuelve el array de tareas guardado o [] si no hay nada guardado.
 */

export function getTasks() {
    try {
        const raw = localStorage.getItem(TASK_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch(error) {
        console.error("The saved tasks could not be read: ", error);
        return [];
    }
}

/**
 * Guarda el array de tareas en el localStorage.
 */

export function saveTasks(tasks) {
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
}
/**
 * Devuelve el tema guardado.
 */

export function saveTheme(theme) {
    localStorage.setItem("theme", theme);
}

/**
 * Guarda el tema elegido por la persona.
 */

export function getTheme() {
    return localStorage.getItem("theme");
}