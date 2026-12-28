# Cloud Monitoring & Incident Management System

A MERN stack web application that monitors simulated cloud infrastructure metrics and manages incidents through an interactive dashboard.

## Features

- Infrastructure monitoring dashboard.
- CPU, Memory, Disk and Network usage metrics.
- Automatic detection of high resource utilization.
- Automatic incident creation when thresholds are exceeded.
- Automatic resolution of monitoring-generated incidents when metrics return to normal.
- Manual incident creation.
- Incident search and status filtering.
- MongoDB database integration.
- Modern responsive dashboard.

## Technologies Used

- MongoDB
- Express.js
- React.js
- Node.js
- JavaScript
- CSS
- Vite

## Project Structure

```text
Cloud-Monitoring-System/
├── backend/
│   ├── models/
│   │   ├── Incident.js
│   │   └── Metric.js
│   ├── routes/
│   │   ├── incidents.js
│   │   └── metrics.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB
- Git

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Cloud-Monitoring-System
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
MONGO_URI=mongodb://127.0.0.1:27017/cloudmonitoring
PORT=5000
```

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal, usually `http://localhost:5173`.

## Testing

- MongoDB database connection.
- Incident creation and retrieval.
- Incident status updates.
- Frontend and backend API communication.
- Automatic monitoring incident creation.
- Automatic resolution of monitoring-generated incidents.

## Code0 AI Development Experience

The Code0 VS Code extension was used during development to assist with:

1. Understanding the MERN application structure.
2. Developing React dashboard components.
3. Creating Express backend API routes.
4. Debugging frontend and backend issues.
5. Reviewing code structure and readability.

The suggestions were reviewed and application workflows were tested during development. Specific activities and outcomes should reflect the actual work performed using Code0.


**Project Screenshots**

#Screenshot 1


#Screenshot 2


#Screenshot 3


#Screenshot 4


#Screenshot 5


#Screenshot 6


#Screenshot 7

## Known Limitations

- Infrastructure metrics are simulated for demonstration.
- The application is not connected to real cloud infrastructure.
- Automatic monitoring runs while the frontend application is active.

## Author

**G.Divya**

B.Tech – Computer Science and Engineering
