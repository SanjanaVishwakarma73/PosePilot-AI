# PosePilot AI

An intelligent photography assistant powered by computer vision, deep learning, and machine learning to provide real-time human pose detection, pose recommendations, posture analysis, reference pose matching, and camera positioning guidance.

## Planned Tech Stack

- **Frontend:** React.js + Vite, Tailwind CSS, JavaScript
- **Backend:** Python, FastAPI, REST APIs
- **Computer Vision & AI/ML:** MediaPipe, OpenCV, NumPy, Scikit-learn, PyTorch (CPU-first)
- **Database:** MongoDB *(deferred to later phase)*

## Project Structure

```text
posepilot-ai/
├── frontend/          # React + Vite + Tailwind CSS application
├── backend/           # FastAPI server, CV/pose/ML services, API routes
├── ml_research/       # Datasets, notebooks, training scripts, evaluations
└── docs/              # Architecture diagrams, API specs, project documentation
```

## Phase 0 Setup

### Prerequisites
- Node.js `v24+` and npm
- Python `3.11` (for AI/ML compatibility alongside any existing Python installation)
- Git

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Backend Environment (Python 3.11)
```bash
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
```
