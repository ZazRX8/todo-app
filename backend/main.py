from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TaskCreate(BaseModel):
    text: str = Field(min_length=1, max_length=200)

class TaskUpdate(BaseModel):
    done: bool

tasks = [
    {"id": 1, "text": "Выучить Python", "done": False},
    {"id": 2, "text": "Создать сервер на FastAPI", "done": True},
    {"id": 3, "text": "Подключить фронтенд к бэкенду", "done": False},
]
next_id = 4


@app.get("/tasks")
def get_tasks():
    return tasks

@app.post("/tasks", status_code=201)
def create_task(data: TaskCreate):
    global next_id
    task = {"id": next_id, "text": data.text, "done": False}
    next_id += 1
    tasks.append(task)
    return task

@app.patch("/tasks/{task_id}")
def update_task(task_id: int, data: TaskUpdate):
    for task in tasks:
        if task["id"] == task_id:
            task["done"] = data.done
            return task
    raise HTTPException(status_code=404, detail="Задача не найдена")

@app.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int):
    for task in tasks:
        if task["id"] == task_id:
            tasks.remove(task)
            return
    raise HTTPException(status_code=404, detail="Задача не найдена")    