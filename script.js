// ===== Настройки и элементы страницы =====

const API_URL = "http://127.0.0.1:8000";

const input = document.getElementById("task-input");
const addButton = document.getElementById("add-button");
const taskList = document.getElementById("task-list");
const errorMessage = document.getElementById("error-message");

// ===== Данные =====

// Локальная копия списка задач. Источник правды - сервер,
// мы обновляем этот массив только после его подтверждения.
let tasks = [];

// ===== Отрисовка =====

// Очищает список и заново рисует его по данным из массива tasks
function render() {
  taskList.innerHTML = "";

  tasks.forEach(function (task) {
    const li = document.createElement("li");
    li.textContent = task.text;

    if (task.done) {
      li.classList.add("done");
    }

    // Клик по задаче - меняем статус на противоположный
    li.addEventListener("click", function () {
      toggleTask(task.id, !task.done);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "✕";
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", function (event) {
      // Клик по крестику не должен считаться кликом по задаче
      event.stopPropagation();
      deleteTask(task.id);
    });

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

// ===== Работа с сервером =====

// Загружает список задач с сервера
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

// Отправляет новую задачу на сервер и добавляет ответ в список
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

    // Сервер сам назначает id и возвращает готовую задачу
    const newTask = await response.json();
    tasks.push(newTask);
    input.value = "";
    render();
  } catch (error) {
    console.error("Не удалось добавить задачу:", error);
    errorMessage.textContent = "Не удалось добавить задачу.";
  }
}

// Меняет статус задачи на сервере, затем обновляет его на странице
async function toggleTask(taskId, newDone) {
  try {
    errorMessage.textContent = "";

    const response = await fetch(API_URL + "/tasks/" + taskId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: newDone }),
    });

    if (!response.ok) {
      throw new Error("Сервер ответил ошибкой: " + response.status);
    }

    // Берём статус из ответа сервера, а не придумываем свой
    const updatedTask = await response.json();

    const task = tasks.find(function (t) {
      return t.id === taskId;
    });
    task.done = updatedTask.done;

    render();
  } catch (error) {
    console.error("Не удалось обновить задачу:", error);
    errorMessage.textContent = "Не удалось обновить задачу.";
  }
}

// Удаляет задачу на сервере, затем убирает её из списка на странице
async function deleteTask(taskId) {
  try {
    errorMessage.textContent = "";

    const response = await fetch(API_URL + "/tasks/" + taskId, {
      method: "DELETE",
    });

    // При успешном удалении сервер отвечает кодом 204 без тела,
    // поэтому response.json() здесь вызывать нельзя
    if (!response.ok) {
      throw new Error("Сервер ответил ошибкой: " + response.status);
    }

    // Оставляем все задачи, кроме удалённой
    tasks = tasks.filter(function (t) {
      return t.id !== taskId;
    });
    render();
  } catch (error) {
    console.error("Не удалось удалить задачу:", error);
    errorMessage.textContent = "Не удалось удалить задачу.";
  }
}

// ===== Обработчики событий =====

addButton.addEventListener("click", addTask);

input.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

// ===== Запуск =====

loadTasks();