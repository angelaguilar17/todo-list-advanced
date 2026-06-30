//stats.js
//Calcula las cifras del panel lateral de estadísticas.

const CATEGORIES = ["work", "study", "personal", "other"];
const PRIORITIES = ["high", "medium", "low"];

/**
 * Devuelve el objeto con todas las cifras del panel de estadísticas.
 */

export function computeStats(tasks) {
    const total = tasks.length;

    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = total - completed;

    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const byCategory = CATEGORIES.reduce((acc, category) => {
        acc[category] = tasks.filter((t) => t.category === category).length;
        return acc;
    }, {});

    const byPriority = PRIORITIES.reduce((acc, priority) => {
        acc[priority] = tasks.filter((t) => t.priority === priority).length;
        return acc;
    }, {});

    return {
        total,
        completed,
        pending,
        rate,
        byCategory,
        byPriority,
    };
}