🏛️ Nagarik Awaaz
Civic Issue Reporting & Resolution Platform for Bharatpur Metropolitan City


Nagarik Awaaz is a lightweight, mobile-first civic reporting platform built to bridge the gap between the citizens of Bharatpur Metropolitan City (BMC) and their local ward offices. It empowers citizens to report civic problems—such as broken roads, uncollected garbage, or water outages—in under a minute, and provides government staff with a streamlined dashboard to act on and resolve these issues with full public transparency.

🌟 Key Features
For Citizens
-Fast, Accountless Reporting: Report an issue in under a minute without needing an app download or account creation.
-Smart Geolocation: Automatically captures GPS coordinates and routes the issue to the correct local ward office.
-Offline-Ready: Built as a Progressive Web App (PWA). If you lose internet, your report is saved locally and automatically submitted when connectivity is restored.
-Transparent Status Board: View a live, interactive map of all reported issues in your ward and track their status in real-time.

For Ward Officials
-Role-Gated Dashboards: Ward staff have a secure portal displaying only the issues within their jurisdiction.
-Simple 3-Action Workflow: Staff can quickly Acknowledge, Reject (with a public reason), or Resolve an issue.
-Mandatory Proof: Closing a ticket requires photographic proof of the resolution, ensuring accountability.
-Analytics & Data Export: Visual breakdowns of issue statuses and one-click CSV exports for municipal audits.

🛠️ Technology Stack
Frontend (Client & PWA):
React 19 & TypeScript
Vite (for blazing fast builds)
React-Leaflet (Interactive mapping)
IndexedDB (for offline tolerance)
Recharts (for dashboard analytics)
Browser-side Image Compression (to ensure low bandwidth usage)

Backend (API Server):
Node.js & Express 5 (TypeScript)
PostgreSQL + PostGIS (for spatial and boundary queries)
Sharp (for image optimization pipeline)
JWT Authentication for Staff

🚀 Getting Started
Follow these steps to run the platform locally on your machine.

Prerequisites
Node.js (v18 or higher)
PostgreSQL (with the PostGIS extension installed)
1. Clone the repository
bash
git clone https://github.com/sudip90102/Nagarik-Awaaz.git
cd Nagarik-Awaaz
2. Setup the Backend
bash
cd backend
npm install
Create a .env file in the backend folder and add your database credentials based on backend/src/db/index.ts.

bash
# Start the backend development server
npm run dev
3. Setup the Frontend
Open a new terminal window:

bash
cd frontend
npm install
# Start the frontend development server
npm run dev
The frontend will be available at http://localhost:5173 and the backend API at http://localhost:3000.

📍 Pilot Scope (Current Phase)
To ensure high responsiveness and government adoption, the current pilot phase is strictly limited to:

Garbage & Waste (overflowing bins, illegal dumping)
Broken Roads & Potholes
Water Supply Problems
Street Light Issues
Drainage & Sanitation
(Issues requiring specialized inspection, like structural building damage, are omitted from this phase to guarantee trust and rapid resolution).
