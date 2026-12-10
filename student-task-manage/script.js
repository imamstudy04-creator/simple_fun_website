
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("category");
const deadlineInput = document.getElementById("deadline");
const taskList = document.getElementById("taskList");
const filterInput = document.getElementById("filter");
const emptyMessage = document.getElementById("emptyMessage");

let tasks = JSON.parse(localStorage.getItem("studentTasks") || "[]");

document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Prevent choosing a past date for new tasks.
const localToday = new Date();
const year = localToday.getFullYear();
const month = String(localToday.getMonth() + 1).padStart(2, "0");
const day = String(localToday.getDate()).padStart(2, "0");
deadlineInput.min = `${year}-${month}-${day}`;

function saveTasks() {
    localStorage.setItem("studentTasks", JSON.stringify(tasks));
}

function updateStats() {
    const completedCount = tasks.filter(task => task.completed).length;

    document.getElementById("total").textContent = tasks.length;
    document.getElementById("completed").textContent = completedCount;
    document.getElementById("pending").textContent =
        tasks.length - completedCount;
}

function renderTasks() {
    taskList.replaceChildren();

    const filter = filterInput.value;

    const visibleTasks = tasks.filter(task => {
        if (filter === "pending") return !task.completed;
        if (filter === "completed") return task.completed;
        return true;
    });

    emptyMessage.style.display =
        visibleTasks.length === 0 ? "block" : "none";

    visibleTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item" +
            (task.completed ? " done" : "");

        const info = document.createElement("div");
        info.className = "task-info";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const details = document.createElement("div");

        const title = document.createElement("div");
        title.className = "task-title";
        title.textContent = task.title;

        const meta = document.createElement("div");
        meta.className = "task-meta";
        meta.textContent = "Due: " + task.deadline;

        details.append(title, meta);
        info.append(checkbox, details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = task.category;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        actions.append(tag, deleteButton);
        item.append(info, actions);
        taskList.appendChild(item);
    });

    updateStats();
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = taskInput.value.trim();
    const deadline = deadlineInput.value;

    if (!title || !deadline) {
        alert("Please enter a task and deadline.");
        return;
    }

    tasks.push({
        id: Date.now() + Math.random(),
        title: title,
        category: categoryInput.value,
        deadline: deadline,
        completed: false
    });

    saveTasks();
    taskForm.reset();
    deadlineInput.min = `${year}-${month}-${day}`;
    renderTasks();
    taskInput.focus();
});

filterInput.addEventListener("change", renderTasks);

renderTasks();
