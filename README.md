# MediPulse

MediPulse is a healthcare coordination application with separate client-facing and administrator interfaces. The project combines role-based workflows for patients, doctors, hospitals, and ambulance drivers with appointment, emergency, and blood-donor management.

> **Deployment note:** The links below are the production URLs supplied for this project. They have not been independently checked for availability. The repository does not establish production readiness or regulatory compliance.

## Live Application Links

| Application | Link |
| --- | --- |
| Patient and client application | [https://medi-pulse-client.vercel.app/](https://medi-pulse-client.vercel.app/) |
| Admin dashboard | [https://medi-pulse-admin.vercel.app/login](https://medi-pulse-admin.vercel.app/login) |
| Backend API | [https://medipulse-187w.onrender.com](https://medipulse-187w.onrender.com) |

The backend root responds with a welcome message; it is not an API documentation page.

## Project Overview

MediPulse brings several healthcare coordination workflows into one web application. Its objectives are to provide role-specific workspaces, support appointment administration, coordinate emergency requests, and manage blood-bank and donor information through a shared backend.

The patient, doctor, hospital, and ambulance-driver experiences are in the main React application. Administrators use a separate React application. Both frontends communicate with an Express API backed by MongoDB.

## Key Features

- **Patient portal:** Manage a patient account, browse hospitals and doctors, book appointments, and access emergency support.
- **Doctor portal:** Manage a doctor profile and availability, review appointments, and update appointment and clinical information.
- **Hospital portal:** View hospital activity and manage hospital-related doctor, patient, ambulance, and emergency workflows.
- **Ambulance driver portal:** View allocated emergency cases and update ambulance availability and case status.
- **Admin dashboard:** Review and manage hospitals, doctors, patients, appointments, ambulances, donors, and emergency reports.
- **Appointment management:** Create and manage appointment requests, record payment details, and support reminder workflows.
- **Emergency coordination:** Validate location coordinates, locate available resources, and manage emergency requests and dispatch status.
- **Blood-bank and donor management:** Maintain blood-bank and inventory information, register donors, and manage blood requests.
- **Real-time updates:** Socket.IO is used for selected appointment, doctor-availability, emergency, and blood-request updates.

Actions are subject to the account role and the server-side route rules. Payment and messaging workflows depend on external service configuration.

## User Roles and Functionalities

| Role | Main workflows |
| --- | --- |
| Patient | Account/profile, provider discovery, appointment requests, emergency assistance, and nearby donor search. |
| Doctor | Profile and availability, appointment review and updates, clinical information, and appointment payment/reminder workflows. |
| Hospital | Hospital profile and dashboard, doctor/patient coordination, and ambulance/emergency workflows. |
| Ambulance driver | Ambulance status and assigned emergency-case updates. |
| Administrator | Cross-hospital administration of users, appointments, ambulances, donors, and emergency reports. |

## Technology Stack

| Area | Technologies present in the project |
| --- | --- |
| Frontend | React 19, Vite 8, React Router, Tailwind CSS, Recharts, jsPDF, Socket.IO client |
| Backend | Node.js (ES modules), Express 5, Socket.IO, Multer |
| Database | MongoDB and Mongoose, including geospatial queries |
| Authentication | JSON Web Tokens (JWT), bcrypt password hashing, and role/ownership middleware |
| Integrations | Razorpay payment flow, Twilio SMS/WhatsApp reminders, and OpenStreetMap Nominatim reverse geocoding |

Razorpay and Twilio functionality requires valid credentials and configuration. The production database provider is not identified by the repository configuration.

## System Architecture

The two browser applications use the Express REST API for application data. The backend applies middleware and routes requests to controllers and services; Mongoose persists data in MongoDB. Socket.IO runs on the backend HTTP server and sends selected updates to connected frontends. The main frontend also uses Nominatim for reverse geocoding.

```mermaid
flowchart LR
    subgraph Browser["Browser"]
        Client["Patient, doctor, hospital<br/>and driver UI"]
        Admin["Admin dashboard"]
    end

    subgraph Server["Node.js backend"]
        API["Express REST API"]
        Logic["Routes, middleware,<br/>controllers and services"]
        Socket["Socket.IO"]
        Models["Mongoose models"]
    end

    DB[("MongoDB")]
    Payments["Razorpay"]
    Messaging["Twilio SMS / WhatsApp"]
    Geocoding["Nominatim"]

    Client -->|"HTTP / JSON + Bearer JWT"| API
    Admin -->|"HTTP / JSON + Bearer JWT"| API
    API --> Logic --> Models --> DB
    API <-->|"Socket.IO"| Socket
    Client <-->|"Selected events"| Socket
    Admin <-->|"Selected events"| Socket
    Logic -. "Payment operations" .-> Payments
    Logic -. "Appointment reminders" .-> Messaging
    Client -. "Reverse geocoding" .-> Geocoding
```

## Application Workflow

1. A user opens the client application or admin dashboard and signs in or registers through the relevant role workflow.
2. The frontend sends API requests to the backend. Authenticated requests include a Bearer token.
3. The backend validates requests and applies authentication, role, and resource-access checks before handling application operations.
4. Services read or update MongoDB through Mongoose. Configured payment or reminder flows can also call Razorpay or Twilio.
5. For supported workflows, the backend and connected frontends exchange selected Socket.IO events.

## Screenshots

These are static repository captures. They do not verify current production availability, live data, or operational metrics.

### Home page

![MediPulse home page](docs/screenshots/home-page.png)

### Patient dashboard

![MediPulse patient dashboard](docs/screenshots/patient-dashboard.png)

### Doctor dashboard

![MediPulse doctor dashboard](docs/screenshots/doctor-dashboard.png)

### Hospital dashboard

![MediPulse hospital dashboard](docs/screenshots/hospital-dashboard.png)

### Ambulance driver dashboard

![MediPulse ambulance driver dashboard](docs/screenshots/ambulance-dashboard.png)

### Admin dashboard

![MediPulse admin dashboard](docs/screenshots/admin-dashboard.png)

## Project Directory Structure

```text
MediPulse/
├── client/
│   ├── doctor-frontend/          # Patient, doctor, hospital, and driver application
│   │   ├── public/
│   │   └── src/
│   │       ├── components/
│   │       ├── lib/              # API, auth, Socket.IO, and geolocation helpers
│   │       └── pages/
│   └── doctor-admin/             # Separate administrator application
│       ├── public/
│       └── src/
│           ├── components/
│           ├── lib/
│           └── pages/
├── docs/
│   └── screenshots/
└── server/
    ├── controllers/
    ├── helper/                   # Admin seeding scripts
    ├── middleware/
    ├── models/
    ├── routes/
    ├── services/
    ├── tests/                    # Authentication and emergency geolocation tests
    └── utils/
```

There is no root package manifest. Install dependencies separately in `server`, `client/doctor-frontend`, and `client/doctor-admin`.

## Installation and Local Development

### Prerequisites

- Node.js 20.19+ or 22.12+ for the Vite 8 frontends.
- npm.
- A MongoDB instance reachable by the backend.
- Git.

### Clone the repository

```bash
git clone https://github.com/pushkar-baravkar/MediPulse.git
cd MediPulse
```

### Install dependencies

Run `npm ci` in each application directory:

```bash
cd server
npm ci
```

```bash
cd client/doctor-frontend
npm ci
```

```bash
cd client/doctor-admin
npm ci
```

### Configure MongoDB and the backend

Create `server/.env` for local development. The backend requires a MongoDB connection string and a JWT secret. For example:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medipulse
JWT_SECRET=<replace-with-a-long-random-secret>
FRONTEND_URLS=http://localhost:5173,http://localhost:5174
```

Start a local MongoDB instance before starting the backend, or use a MongoDB connection string for an instance you control. The repository does not identify which database provider is used in production. Do not commit `.env` files or real credentials.

The backend defaults to port `3000` if `PORT` is omitted. Setting it to `5000` matches the local API URL used by the frontend examples below.

### Configure both frontends

Both frontend directories contain an `.env.example`. Copy it to `.env.local` in that frontend directory and set:

```dotenv
VITE_API_BASE_URL=http://localhost:5000
```

Vite variables are included in browser builds and must not contain secrets.

### Start the backend and frontends

Run each command in a separate terminal, from its indicated directory:

```bash
# Terminal 1
cd server
npm run dev
```

```bash
# Terminal 2
cd client/doctor-frontend
npm run dev -- --port 5173 --strictPort
```

```bash
# Terminal 3
cd client/doctor-admin
npm run dev -- --port 5174 --strictPort
```

These are development-only addresses. Open the Vite URLs printed in the terminal. The backend allows these local origins for CORS.

To seed an admin user locally, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, optionally set `ADMIN_NAME`, then run `npm run seed:admin:credentials` from `server`. Keep the credentials private.

## Environment Variables

The backend reads `server/.env`. The frontends read `VITE_API_BASE_URL`; configure it separately in each Vercel project for production.

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend listening port; defaults to `3000`. |
| `MONGO_URI` | Required MongoDB connection string. |
| `MONGO_URI_FALLBACK` | Optional fallback connection string for an SRV DNS lookup failure. |
| `JWT_SECRET` | Secret used to sign and verify authentication tokens. |
| `FRONTEND_URL`, `FRONTEND_URLS` | Additional allowed CORS origins; `FRONTEND_URLS` accepts comma-separated origins. |
| `VITE_API_BASE_URL` | Frontend API base URL. Use `http://localhost:5000` locally and the production backend URL below in Vercel settings. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Optional Razorpay payment configuration. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SMS_FROM`, `TWILIO_WHATSAPP_FROM` | Optional Twilio messaging configuration. |
| `REMINDER_LEAD_MINUTES`, `REMINDER_SCAN_INTERVAL_MS` | Optional appointment reminder timing settings. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Admin seeding inputs; credentials are required by `npm run seed:admin:credentials`. |

Use placeholders when sharing configuration examples. Never put database credentials, JWT secrets, payment credentials, or messaging tokens in the README or frontend variables.

## API Integration

The production API base URL supplied for this deployment is [`https://medipulse-187w.onrender.com`](https://medipulse-187w.onrender.com). The Express server mounts these route families:

| Route prefix | Functionality |
| --- | --- |
| `/auth` | Registration, login, and authentication workflows |
| `/patients` | Patient resources |
| `/doctors` | Doctor resources |
| `/appointments` | Appointment and payment-related workflows |
| `/hospitals` | Hospital resources and administration |
| `/visitor-counter` | Visitor count and tracking |
| `/api/ambulances` | Ambulance resources |
| `/api/emergency` | Emergency requests and dispatch |
| `/api/bloodbanks` | Blood-bank resources |
| `/api/blood-requests` | Blood requests |
| `/api/donors` | Donor resources |


## Deployment Architecture

The supplied deployment arrangement is:

- **Client frontend:** Vercel — [medi-pulse-client.vercel.app](https://medi-pulse-client.vercel.app/)
- **Admin frontend:** Vercel — [medi-pulse-admin.vercel.app/login](https://medi-pulse-admin.vercel.app/login)
- **Backend:** Deployed on Render

Each Vercel configuration rewrites application routes to `index.html` for client-side routing. Both frontends communicate with the backend over HTTP and Socket.IO. Configure `VITE_API_BASE_URL` for each frontend and configure the backend's `FRONTEND_URLS`/`FRONTEND_URL` CORS settings for the deployed frontend origins. The actual Vercel environment values, Render CORS settings, database provider, and service availability were not independently verified.

## Security Features

- JWT Bearer tokens are used for authenticated API requests; backend middleware applies role and resource-access checks.
- Passwords are hashed with bcrypt.
- Shared backend error middleware handles not-found and request errors, including common malformed JSON, duplicate-key, and Mongoose validation/cast failures.
- Frontend API helpers clear the stored session and redirect to login when an authenticated request receives `401`.
- The frontends currently store authentication tokens in `localStorage`, which has security trade-offs on shared or compromised devices.
- Socket.IO room registration accepts user/role details from the connecting client. Do not treat room membership as authorization for sensitive events without server-side socket authentication and authorization.

The repository does not establish production security or healthcare-regulatory compliance. Use test data for evaluation and do not submit real patient information.

## Testing

The backend tests use Node's built-in test runner. From `server`, run all existing tests:

```bash
node --test
```

Run the emergency geolocation tests specifically:

```bash
node --test tests/emergencyGeo.test.js
```

These tests cover coordinate parsing and validation, positive search radii, bounding-box fallback behavior, distance calculation, and middleware rejection of invalid coordinates.

Both frontend projects define `lint` and `build` scripts. Run them from the relevant frontend directory:

```bash
npm run lint
npm run build
```

The backend `npm test` script is currently a placeholder that exits with an error; use `node --test` as shown above.

## Future Enhancements

- Authenticate Socket.IO connections and authorize room membership on the server.
- Define and test an explicit token expiry and refresh policy.
- Expand automated integration tests for authentication, appointments, and emergency workflows.
- Replace the backend's placeholder `npm test` script with the supported test command.
- Provide a backend environment template and align development defaults.
- Review production monitoring, upload storage, backups, and privacy controls before handling real healthcare data.

## Contributors / Developer Information

- **Project:** MediPulse
- **Repository:** [pushkar-baravkar/MediPulse](https://github.com/pushkar-baravkar/MediPulse)
- **Repository owner:** [pushkar-baravkar](https://github.com/pushkar-baravkar)

### AI-Assisted Development and Code0 Contribution

Code0 was used for architecture analysis and recommendations. Its activities included analyzing the application architecture and module relationships; identifying backend, authentication, security, and reliability improvement opportunities; and recommending centralized API error handling, expired-session handling, stronger emergency geolocation validation and fallback lookup, and focused emergency-geolocation tests.

GitHub Copilot assisted with implementing code changes. Code0 provided analysis and recommendations; it did not directly write or implement application code.
