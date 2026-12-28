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
git clone https://github.com/gadchanda-divya/Cloud-Monitoring.git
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


## AI Development Experience – Code0

Code0 was used as an AI development assistant during the development and review of this project. I independently reviewed the suggestions and verified the project workflows.

### Development Activities

1. **Project Architecture Review**
   - Reviewed the MERN folder structure and frontend-backend communication.
   - Identified API endpoints, database models, and data flow.
   - Understood how incidents are created, fetched, and resolved.

2. **React Dashboard Code Review**
   - Reviewed React state management, monitoring logic, and incident handling.
   - Identified UI styling, loading-state, and error-feedback improvements.
   - Checked frontend API integration.

3. **Backend Code Review**
   - Reviewed MongoDB connection, Mongoose models, and Express routes.
   - Identified validation, HTTP status code, security, and pagination improvements.
   - Found a filename casing issue that could affect Linux deployment.

4. **Incident Workflow Review**
   - Reviewed manual incident creation and automatic incident detection.
   - Identified duplicate incident risks and automatic resolution issues.
   - Examined API failure handling and monitoring feedback.

### How Code0 Helped

Code0 helped me understand the project architecture, review implementation quality, identify potential bugs, and recognize improvements in validation, error handling, and maintainability.

### Independent Verification

I tested the application locally, checked the dashboard and incident workflows, reviewed the backend API behavior, and verified the GitHub repository and screenshots. I evaluated Code0 suggestions before deciding on changes.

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
