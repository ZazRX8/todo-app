const API_URL = "http://127.0.0.1:8000";

const input = document.getElementById("task-input");
const addButton = document.getElementById("add-button");
const taskList = document.getElementById("task-list");
const errorMessage = document.getElementById("error-message");

let tasks = [];


async function deleteTask(taskId) {
  try {
    errorMessage.textContent = "";

    const response = await fetch(API_URL + "/tasks/" + taskId, { method: "DELETE" });

    if (!response.ok) {
      throw new Error("Сервер ответил ошибкой: " + response.status);
    }

    tasks = tasks.filter(function (t) {
      return t.id !== taskId;
    });
    render();
  } catch (error) {
    console.error("Не удалось удалить задачу:", error);
    errorMessage.textContent = "Не удалось удалить задачу.";
  }
}


function render() {
  taskList.innerHTML = "";

  tasks.forEach(function (task) {
    const li = document.createElement("li");
    li.textContent = task.text;

    if (task.done) {
      li.classList.add("done");
    }

        li.addEventListener("click", async function () {
      try {
        errorMessage.textContent = "";

        const response = await fetch(API_URL + "/tasks/" + task.id, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ done: !task.done }),
        });

        if (!response.ok) {
          throw new Error("Сервер ответил ошибкой: " + response.status);
        }

        const updatedTask = await response.json();
        task.done = updatedTask.done;
        render();
      } catch (error) {
        console.error("Не удалось обновить задачу:", error);
        errorMessage.textContent = "Не удалось обновить задачу.";
      }
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "✕";
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", function (event) {
      event.stopPropagation();

      deleteTask(task.id);
    });

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

async function addTask() {
  const text = input.value.trim();

  if (text === "") {
    return;
  }

  try {
    errorMessage.textContent = "";

    const response = await fetch(API_URL + "/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text }),
    });

    if (!response.ok) {
      throw new Error("Сервер ответил ошибкой: " + response.status);
    }

    const newTask = await response.json();
    tasks.push(newTask);
    input.value = "";
    render();
  } catch (error) {
    console.error("Не удалось добавить задачу:", error);
    errorMessage.textContent = "Не удалось добавить задачу.";
  }
}

addButton.addEventListener("click", addTask);

input.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

async function loadTasks() {
  try {
    errorMessage.textContent = "";

    const response = await fetch(API_URL + "/tasks");

    if (!response.ok) {
      throw new Error("Сервер ответил ошибкой: " + response.status);
    }

    tasks = await response.json();
    render();
  } catch (error) {
    console.error("Не удалось загрузить задачи:", error);
    errorMessage.textContent = "Не удалось загрузить задачи. Сервер не отвечает.";
  }
}

loadTasks();