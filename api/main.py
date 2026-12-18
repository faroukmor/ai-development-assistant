import sys
import os
import asyncio
import time
import tkinter as tk
from tkinter import filedialog

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from core.assistant.ai_assistant import AIDevelopmentAssistant

app = FastAPI(title="AI Development Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DEFAULT_PROJECT_PATH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
assistant = AIDevelopmentAssistant(DEFAULT_PROJECT_PATH)
current_project_path = DEFAULT_PROJECT_PATH

class ProjectRequest(BaseModel):
    project_path: str

class ChatRequest(BaseModel):
    question: str
    project_path: str | None = None

@app.get("/api/health")
def health():
    return {"status": "ok", "model": assistant.model_info, "project_path": current_project_path}

@app.post("/api/projects")
async def set_project(request: ProjectRequest):
    global assistant, current_project_path

    project_path = request.project_path.strip()

    if not os.path.exists(project_path):
        return {"error": f"Path does not exist: {project_path}"}

    try:
        assistant = AIDevelopmentAssistant(project_path)
        current_project_path = project_path

        return {
            "status": "success",
            "message": f"Project loaded: {project_path}",
            "model": assistant.model_info
        }
    except Exception as e:
        return {"error": f"Failed to load project: {str(e)}"}

@app.get("/api/browse-folder")
async def browse_folder():
    try:
        root = tk.Tk()
        root.withdraw()
        root.attributes('-topmost', True)
        folder_path = filedialog.askdirectory(title="Select Project Folder")
        root.destroy()

        if folder_path:
            return {"project_path": folder_path}
        return {"project_path": None}
    except Exception as e:
        return {"error": str(e)}

async def stream_generator(question: str, project_path: str | None = None):
    loop = asyncio.get_event_loop()
    start_time = time.time()
    chunk_count = 0

    global assistant, current_project_path
    if project_path and project_path != current_project_path:
        try:
            if os.path.exists(project_path):
                assistant = AIDevelopmentAssistant(project_path)
                current_project_path = project_path
                print(f"🔄 Switched to project: {project_path}")
        except Exception as e:
            print(f"⚠️ Could not switch project: {e}")

    print(f"\n🔥 Starting stream for question: {question[:50]}...")
    print(f"📁 Using project path: {current_project_path}")

    def sync_generator():
        for chunk in assistant.answer_stream(question):
            if chunk:
                yield chunk

    iterator = sync_generator()
    while True:
        try:
            chunk = await loop.run_in_executor(None, next, iterator, None)
            if chunk is None:
                break
            chunk_count += 1
            elapsed = round(time.time() - start_time, 2)
            print(f"📤 Sending chunk #{chunk_count} ({elapsed}s): {chunk[:60]!r}")
            yield chunk
        except StopIteration:
            print(f"✅ Stream finished. Total chunks: {chunk_count}")
            break
        except Exception as e:
            print(f"❌ Stream error: {type(e).__name__}: {e}")
            yield f"\n[SERVER ERROR: {str(e)}]"
            break

@app.post("/api/chat")
async def chat(request: ChatRequest):
    return StreamingResponse(
        stream_generator(request.question, request.project_path),
        media_type="text/plain; charset=utf-8",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )
