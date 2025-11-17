# Form Management Chatbot

Form Management Chatbot is a full-stack web application that allows users to chat with an AI assistant capable of collecting and managing structured form submissions. The project features a FastAPI backend and a Next.js + TailwindCSS frontend, providing a modern, responsive interface for interacting with the chatbot and managing form data.

## Features

- 💬 **AI Chat Interface** — Chat with an AI assistant that can collect structured information through natural conversation.
- 🗂️ **Form Management** — View, edit, and delete form submissions associated with each chat.
- 🧠 **FastAPI Backend** — RESTful API for chat and form data management.
- ⚡ **Next.js Frontend** — Modern, responsive UI built with React and TailwindCSS.
- 🧩 **SQLite Database** — Simple and lightweight database for local development.

## Tech Stack

- **Frontend:** Next.js, React, TailwindCSS, TypeScript
- **Backend:** FastAPI, SQLAlchemy, Alembic
- **Database:** SQLite
- **Language:** Python, TypeScript

## Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/form-management-chatbot.git
cd form-management-chatbot
```

### 2. Set Up the Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload
```

The backend will start on [http://localhost:8000](http://localhost:8000).
You can view the API documentation at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Set Up the Frontend
```bash
cd frontend
npm install
npm run dev
```

The frontend will start on [http://localhost:3000](http://localhost:3000).

## Project Structure

```
backend/   → FastAPI backend (APIs, database models, CRUD)
frontend/  → Next.js frontend (UI, chat interface)
```

## Future Improvements

- Add authentication and user accounts
- Integrate with external APIs (e.g., Slack, Google Forms)
- Enhance AI capabilities for more complex workflows
- Deploy to cloud (e.g., Vercel + Render)

## License

This project is open-source and available under the MIT License.
