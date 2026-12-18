# ♻️ WasteWise AI
### Smart Waste Collection Prediction System

WasteWise AI is an AI-powered smart waste management platform designed to predict waste generation, manage citizen complaints, optimize waste collection routes, and improve waste management efficiency.

The system provides separate dashboards for Admin, Staff, and Citizens.

## 🚀 Features

### 1. User Authentication
- User Registration and Login
- Role-based access
- Admin, Staff, and Citizen dashboards

### 2. Waste Prediction
- Machine Learning-based waste prediction
- Linear Regression model
- Waste generation estimation
- Low, Medium, and High priority classification
- Bulk waste predictions

### 3. Complaint Management
- Citizen complaint submission
- AI-based complaint classification
- Duplicate complaint detection
- Complaint status tracking
- Real-time notifications

### 4. AI Chatbot
- Gemini AI integration
- English, Marathi, and Hindi support
- RAG-based knowledge assistance
- Waste segregation recommendations

### 5. Waste Map
- Interactive map using Leaflet
- Area-wise waste information
- Location markers

### 6. Route Optimization
- Google OR-Tools integration
- Optimized waste collection routes
- Route visualization

### 7. Reports and Analytics
- Waste prediction reports
- Complaint analytics
- Dashboard statistics
- AI-generated reports

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Recharts
- Leaflet

**Backend**
- Python
- FastAPI
- REST API
- WebSockets

**Database**
- MongoDB Atlas

**Artificial Intelligence & Machine Learning**
- Gemini AI
- Scikit-learn
- Natural Language Processing
- Retrieval-Augmented Generation (RAG)
- ChromaDB

**Optimization**
- Google OR-Tools

**Tools**
- VS Code
- Git
- GitHub

## 📁 Project Structure

```text
WasteWise-AI/
│
├── backend/
│   └── app/
│       ├── database/
│       ├── knowledge_base/
│       ├── ml/
│       ├── routes/
│       └── services/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       └── pages/
│
└── .gitignore
```

## ⚙️ Installation and Setup

### Prerequisites
- Python
- Node.js and npm
- MongoDB Atlas account
- Gemini API key

### 1. Clone Repository

```bash
git clone https://github.com/kadam806/WasteWise-AI.git
cd WasteWise-AI
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the backend dependencies required by the project and configure the environment variables in `backend/.env`.

Start backend:

```bash
python -m uvicorn app.main:app --port 8000
```

Backend API documentation:

http://localhost:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

http://localhost:5173

## 🔐 Environment Variables

Keep API keys, database credentials, and secret keys inside the backend `.env` file.

**Never upload your actual `.env` file to GitHub.**

## 🎯 Project Objective

The main objective of WasteWise AI is to improve waste collection management through machine learning, artificial intelligence, complaint analysis, and route optimization.

## 👩‍💻 Developer

**Vedika Kadam**

GitHub: https://github.com/kadam806

## 📌 Project Status

Final Year Engineering Project – 2027

---

**WasteWise AI – Making Waste Management Smarter with AI! ♻️**

## 📸 Project Screenshots

### Home Page
![Home Page](frontend/public/screenshots/home.png)

### Login Page
![Login Page](frontend/public/screenshots/login.png)

### Citizen Dashboard
![Citizen Dashboard](frontend/public/screenshots/citizen-dashboard.png)

### Admin Dashboard
![Admin Dashboard](frontend/public/screenshots/admin-dashboard.png)

### Staff Dashboard
![Staff Dashboard](frontend/public/screenshots/staff-dashboard.png)


### Waste Prediction
![Waste Prediction](frontend/public/screenshots/waste-prediction.png)

### Waste Map
![Waste Map](frontend/public/screenshots/waste-map.png)

### Route Optimization
![Route Optimization](frontend/public/screenshots/Routeopti.png)

### AI Chatbot
![AI Chatbot](frontend/public/screenshots/ai-chatbot.png)