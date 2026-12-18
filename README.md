# AI Development Assistant

An offline AI-powered software engineering assistant with both **Command Line Interface (CLI)** and **Web Interface** support.

The goal of this project is to build an intelligent assistant capable of understanding software projects instead of simply answering questions. Unlike traditional AI chatbots, the assistant builds knowledge about an entire codebase and helps developers navigate, understand, maintain, and improve it.

---

## 📋 Table of Contents

- [Overview](#overview)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Installation](#installation)
- [Running the CLI (Original Mode)](#running-the-cli-original-mode)
- [Running the Web Interface (New)](#running-the-web-interface-new)
- [Using the Web Interface](#using-the-web-interface)
- [API Endpoints](#api-endpoints)
- [Development Roadmap](#development-roadmap)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## 🎯 Overview

AI Development Assistant is a codebase-aware AI assistant that:

1. **Scans** your project folder
2. **Indexes** all source files using AST (Abstract Syntax Tree) analysis
3. **Builds** a searchable index of symbols, classes, functions, and relationships
4. **Retrieves** relevant context using hybrid search (keyword + semantic embeddings)
5. **Answers** questions about your project using a local LLM (Ollama)

The assistant answers **only** using the provided project context — it does not invent relationships or provide generic explanations unless necessary.

---

## ⚙️ How It Works

```
┌─────────────────┐
│   Project       │
│   (Source Code) │
└────────┬────────┘
         ↓
┌─────────────────┐
│ Project Scanner │  → Discovers all files in the project
└────────┬────────┘
         ↓
┌─────────────────┐
│ Project Indexer │  → Indexes files and builds metadata
└────────┬────────┘
         ↓
┌─────────────────┐
│   AST Analysis  │  → Extracts symbols, classes, functions, calls
└────────┬────────┘
         ↓
┌─────────────────┐
│   Retrieval     │  → Hybrid search: keyword + semantic embeddings
└────────┬────────┘
         ↓
┌─────────────────┐
│ Context Builder │  → Assembles relevant project context
└────────┬────────┘
         ↓
┌─────────────────┐
│   Local LLM     │  → Ollama (qwen2.5-coder:1.5b)
│   (Ollama)      │  → Runs entirely on your machine
└────────┬────────┘
         ↓
┌─────────────────┐
│ AI Answer       │  → Codebase-aware response
└─────────────────┘
```

---

## 📁 Project Structure

```
ai-development-assistant/
├── main.py                    # Original CLI entry point
├── README.md                  # This file
├── requirements.txt           # Python dependencies
├── .gitignore                 # Git ignore rules
├── LICENSE                    # MIT License
│
├── core/                      # AI engine (Python)
│   ├── __init__.py
│   ├── project/               # Project scanning, loading, indexing
│   │   ├── project.py         # Project model & metadata
│   │   ├── project_scanner.py # File discovery
│   │   ├── project_indexer.py # Index building
│   │   ├── project_loader.py  # File loading
│   │   └── project_file.py    # Individual file model
│   ├── analyzers/             # AST code analysis
│   │   ├── analysis_pipeline.py
│   │   ├── project_type_analyzer.py
│   │   ├── entry_point_analyzer.py
│   │   ├── dependency_analyzer.py
│   │   ├── python_symbol_visitor.py
│   │   └── symbols_analyzer.py
│   ├── retrieval/             # Search & retrieval
│   │   ├── hybrid_retriever.py
│   │   ├── embedding_search.py
│   │   ├── file_search.py
│   │   ├── symbol_search.py
│   │   ├── search_result.py
│   │   └── tokenizer.py
│   ├── context/               # Context construction
│   │   ├── context_builder.py
│   │   ├── context_formatter.py
│   │   ├── file_context_builder.py
│   │   ├── symbol_context_builder.py
│   │   ├── symbol_dependency_builder.py
│   │   └── symbol.py
│   ├── llm/                   # LLM client (Ollama)
│   │   ├── llm_client.py      # Local Ollama client
│   │   └── external_llm_client.py  # External API client (OpenRouter)
│   └── assistant/             # Top-level orchestrator
│       └── ai_assistant.py    # AIDevelopmentAssistant class
│
├── api/                       # Web backend (FastAPI)
│   ├── __init__.py
│   ├── main.py                # FastAPI application & API routes
│   └── routes/                # Future route modules
│
├── frontend/                  # Web interface (HTML/CSS/JS)
│   ├── index.html             # Main HTML page
│   ├── css/
│   │   └── style.css          # Styling (OpenCode-inspired dark theme)
│   └── js/
│       └── app.js             # Frontend logic & API communication
│
├── tests/                     # Test suite
├── docs/                      # Documentation (roadmap, etc.)
├── debug/                     # Debug scripts
└── .ai_assistant_cache/       # Local cache (auto-generated)
```

---

## 📦 Requirements

### Python Dependencies

```
- Python 3.10 or newer
- ollama
- fastapi
- uvicorn
- pydantic
- rich
- numpy
```

### Ollama Models

You must have Ollama installed and running locally with the following models:

```bash
ollama pull qwen2.5-coder:1.5b      # Default chat model
ollama pull nomic-embed-text        # Embedding model for semantic search
```

### Install Python Packages

```bash
pip install ollama fastapi uvicorn pydantic rich numpy
```

---

## 🖥️ Running the CLI (Original Mode)

The original command-line interface is still fully functional. Run it with:

```bash
python main.py
```

### CLI Workflow

1. **Project Path**: Enter the path to your project (or press Enter for the default — the current folder)
2. **Model Choice**: Choose between local Ollama (default) or an external model via API key
3. **Indexing**: The assistant scans and indexes your project automatically
4. **Chat**: Type questions about your project. Type `q` to quit.

### Example CLI Session

```bash
$ python main.py

[bold blue]Project Path[/bold blue] [dim](Enter for default)[/dim]
> C:\Users\HP\Documents\Projects\MyProject

[dim]Running locally with Ollama — nothing leaves this machine.[/dim]

[bold cyan]Indexing project...[/bold cyan]

[bold cyan]AI Development Assistant[/bold cyan]
[dim]Offline software engineering assistant[/dim]
Model: qwen2.5-coder:1.5b (Ollama, local)
[dim]Type 'q' to quit[/dim]

[bold green]You[/bold green]
> What is the entry point of this project?

[bold cyan]AI Assistant[/bold green]
...
```

---

## 🌐 Running the Web Interface (New)

The web interface provides a modern, OpenCode-inspired graphical interface that runs in your browser. The Python AI engine remains unchanged — the frontend communicates with it via a FastAPI backend.

### Step 1: Start Ollama (Required)

In a **separate terminal**, start Ollama:

```bash
ollama serve
```

Keep this terminal open in the background.

### Step 2: Start the FastAPI Backend

In another terminal, navigate to the project root and run:

```bash
uvicorn api.main:app --reload --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

### Step 3: Open the Web Interface

Open this file in your browser:

```
frontend/index.html
```

Or double-click the file in Windows Explorer.

---

## 🌐 Using the Web Interface

### Interface Layout

The web interface is divided into three main areas:

```
┌─────────────────┬─────────────────────────────────────┐
│  Conversations  │                                     │
│                 │  AI Assistant                       │
│                 │  Server status:                     │
│                 │  ● Online                           │
│                 │                                     │
│   [ New ]       │                                     │
│                 │  [ Chat messages appear here ]      │
│                 │                                     │
│                 │  [ Type here ] [Folder] [Send]      │
│                 │                                     │
│                 │  Project status bar                 │
└─────────────────┴─────────────────────────────────────┘
```

### Step-by-Step Usage

#### 1. Check Server Status

The top-right corner shows the backend connection status:
- **● Online** (green) — The FastAPI backend is running and reachable
- **● Offline** (red) — The backend is not running. Start it with `uvicorn api.main:app --reload --port 8000`

The status is checked automatically every 5 seconds.

#### 2. Select a Project Folder

Before you can ask questions, you must select a project folder:

1. Click the **"Folder"** button at the bottom of the screen
2. A file manager dialog will open (powered by Python tkinter on the server side)
3. Select your project folder and click "Select Folder"
4. The path will be added automatically and a success message will appear

> **Important**: You cannot send messages until a project folder is selected.

#### 3. Ask a Question

1. Type your question in the input field at the bottom
2. Press **Enter** or click the **"Send"** button
3. The AI assistant will respond with a codebase-aware answer
4. Responses stream in real-time (chunk by chunk)

#### 4. Manage Conversations

- **New Conversation**: Click the **"New"** button in the left sidebar to start a fresh conversation
- **View Previous Conversations**: Click on any conversation in the left sidebar to load its history
- Each conversation remembers which project folder was used

---

## 🔌 API Endpoints

The FastAPI backend exposes the following endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /api/health` | GET | Check server status and model info |
| `POST /api/projects` | POST | Load a project folder (`{"project_path": "..."}`) |
| `GET /api/browse-folder` | GET | Open folder selection dialog on server |
| `POST /api/chat` | POST | Send a question and stream the response (`{"question": "...", "project_path": "..."}`) |

### Example: Health Check

```bash
curl http://localhost:8000/api/health
```

Response:
```json
{
  "status": "ok",
  "model": "qwen2.5-coder:1.5b (Ollama, local)",
  "project_path": "C:/Users/HP/Documents/Projects/MyProject"
}
```

### Example: Send a Chat Message

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What is the entry point?", "project_path": "C:/MyProject"}'
```

Response: Streaming text/plain

---

## 🛣️ Development Roadmap

The project follows a phase-based roadmap:

| Phase | Status | Description |
|-------|--------|-------------|
| Phase 1 | ✅ Complete | Python AI engine (scanner, indexer, analyzer, retriever, LLM client) |
| Phase 2 | ✅ Complete | CLI interface (main.py) |
| Phase 3 | ✅ Complete | Web backend (FastAPI + API routes) |
| Phase 4 | ✅ Complete | Web frontend (HTML/CSS/JS interface) |
| Phase 5 | 🔄 In Progress | UI/UX refinements, dark/light mode, code blocks |
| Phase 6 | ⏳ Planned | File upload support, streaming improvements |
| Phase 7 | ⏳ Planned | Multi-project support, conversation persistence (database) |
| Phase 8 | ⏳ Planned | React migration (optional) |

See [`docs/roadmap.md`](docs/roadmap.md) for detailed planning.

---

## 🔧 Troubleshooting

### Problem: "Server is offline"

**Cause**: The FastAPI backend is not running.

**Solution**: Start the backend in a terminal:
```bash
uvicorn api.main:app --reload --port 8000
```

### Problem: "Could not reach Ollama"

**Cause**: Ollama is not running or the model is not installed.

**Solution**:
```bash
# Start Ollama
ollama serve

# Pull required models
ollama pull qwen2.5-coder:1.5b
ollama pull nomic-embed-text
```

### Problem: "Please select a project folder first"

**Cause**: You tried to send a message without selecting a project folder.

**Solution**: Click the **"Folder"** button at the bottom and select your project folder.

### Problem: OLLAMA_HOST error

**Cause**: The `OLLAMA_HOST` environment variable may be set to an invalid address.

**Solution**: In PowerShell, set it correctly:
```powershell
$env:OLLAMA_HOST = "http://127.0.0.1:11434"
```

### Problem: Port 8000 already in use

**Cause**: Another process is using port 8000.

**Solution**: Use a different port:
```bash
uvicorn api.main:app --reload --port 8001
```

---

## 🔒 Privacy & Data

- **Local by default**: The assistant uses Ollama running on your machine. No code leaves your computer unless you choose to use an external model via API key.
- **Project context**: Source code excerpts are sent to the LLM only for the purpose of answering your question about that specific project.
- **API keys**: If using an external model, the key is kept in memory only and never written to disk.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

## 📞 Support

If you encounter issues, please check the [Troubleshooting](#troubleshooting) section first, then open a GitHub issue with details about your problem.
