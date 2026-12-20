# MediPulse

MediPulse is a MERN healthcare management application with separate experiences for patients, doctors, hospitals, ambulance drivers, and administrators. Its React clients use an Express API backed by MongoDB, with Socket.IO events for selected appointment, availability, emergency, and blood-request updates.

> MediPulse is an application repository, not a medical service. No production deployment or live demo is verified by this README.

## 1. Problem Statement and Objectives

Healthcare coordination can involve disconnected workflows for finding providers, arranging appointments, managing hospital resources, responding to emergencies, and locating blood donors. MediPulse brings several of these workflows into one application.

Project objectives reflected in the code include:

- Provide role-specific interfaces for patients, doctors, hospitals, ambulance drivers, and administrators.
- Support appointment and provider administration workflows.
- Coordinate emergency requests with ambulance availability and location data.
- Maintain blood-bank, blood-inventory, blood-request, and donor records.
- Deliver selected updates to connected clients without requiring a full page reload.

## 2. Key Features and Functionality

| Area | Implemented functionality |
| --- | --- |
| Patient portal | Patient registration and profile management; browse hospitals and search doctors; create and manage appointments; request emergency support and review emergency status. |
| Doctor portal | Doctor profile and availability management; review appointments, update appointment details/status, and access payment and reminder workflows. |
| Hospital portal | Hospital registration and profile/dashboard views; manage patients and doctors, review doctor approval workflows, and manage ambulance and emergency operations. |
| Ambulance driver portal | View the driver's ambulance profile and emergency alerts; update ambulance status and accept, complete, or hide assigned alerts. |
| Admin dashboard | Review and manage hospitals, doctors, patients, and appointments; inspect ambulance, donor, and emergency data. |
| Appointment management | Create, retrieve, update, and cancel/delete appointments according to role permissions; record payments, initiate/verify Razorpay orders, and send appointment reminders. |
| Emergency ambulance coordination | Validate emergency coordinates, find nearby available ambulances, and create, assign, accept, complete, or cancel emergency requests. |
| Blood bank and donor management | Manage and search blood banks; create and update blood requests; register and search donors and expose donor statistics. |
| Real-time updates | Socket.IO events cover appointment status, doctor availability, emergency alerts/status, and new blood requests. Connected frontends subscribe to selected appointment, availability, and emergency events. |

Available actions depend on a user's role and the server-side route authorization rules. Integrations such as payments and messaging also require their respective credentials.

## 3. Technologies Used

| Group | Technologies verified in the project |
| --- | --- |
| Frontend | React 19, Vite 8, React Router, Tailwind CSS, Recharts (analytics), jsPDF (doctor frontend), Socket.IO client |
| Backend | Node.js (ES modules), Express 5, Socket.IO, Multer for uploads |
| Database | MongoDB with Mongoose models and GeoJSON/geospatial queries |
| Authentication | JSON Web Tokens (JWT), `bcrypt` password hashing, and role/owner authorization middleware |
| Integrations | Razorpay appointment payment flow; Twilio SMS and WhatsApp reminders; OpenStreetMap Nominatim reverse geocoding; MongoDB geospatial search |

Twilio and Razorpay features are configuration-dependent. Nominatim is called by the frontend when resolving coordinates to a place label.

## 4. Application Architecture

The two React/Vite applications call the Express REST API. The backend routes requests through middleware, controllers, and services; Mongoose reads and writes MongoDB collections. Socket.IO runs on the same HTTP server and broadcasts selected changes to connected clients. The browser also calls Nominatim directly for reverse geocoding.

```mermaid
flowchart LR
    subgraph Browser["Browser"]
        Portal["Patient / Doctor / Hospital / Driver UI<br/>React + Vite"]
        Admin["Admin dashboard<br/>React + Vite"]
    end

    subgraph Backend["Node.js server"]
        API["Express REST API"]
        Pipeline["Routes → middleware → controllers → services"]
        Realtime["Socket.IO event server"]
        Models["Mongoose models"]
    end

    DB[("MongoDB")]
    Pay["Razorpay"]
    Msg["Twilio SMS / WhatsApp"]
    Geo["Nominatim reverse geocoding"]

    Portal -->|"HTTP / JSON + Bearer JWT"| API
    Admin -->|"HTTP / JSON + Bearer JWT"| API
    API --> Pipeline --> Models --> DB
    API <-->|"Socket.IO"| Realtime
    Portal <-->|"Socket.IO events"| Realtime
    Admin <-->|"Socket.IO events"| Realtime
    Pipeline -. "payment order / verification" .-> Pay
    Pipeline -. "appointment reminders" .-> Msg
    Portal -. "reverse geocode" .-> Geo
```

## 5. Project Folder Structure

```text
MediPulse/
├── client/
│   ├── doctor-frontend/          # Main patient, doctor, hospital, and driver application
│   │   ├── public/               # Static public assets
│   │   └── src/
│   │       ├── components/       # Shared UI, auth guards, realtime components
│   │       ├── lib/              # API/auth/socket/geolocation helpers
│   │       └── pages/            # Role-specific screens and landing/auth pages
│   └── doctor-admin/             # Separate administrator dashboard
│       ├── public/
│       └── src/
│           ├── components/
│           ├── lib/
│           └── pages/
└── server/
    ├── controllers/              # HTTP request handlers
    ├── helper/                   # Admin seeding scripts
    ├── middleware/               # Authentication, authorization, validation, errors
    ├── models/                   # Mongoose schemas
    ├── routes/                   # Express route modules
    ├── services/                 # Application and realtime workflows
    ├── tests/                    # Node.js authentication and emergency geolocation tests
    ├── uploads/                  # Uploaded files
    └── utils/                    # Database, geolocation, reminder, and domain helpers
```

There is no root-level package manifest; install dependencies in each of the three application directories.

## 6. Prerequisites

- Node.js **20.19+** or **22.12+** (the checked-in Vite 8 lockfile declares these supported ranges).
- npm.
- A MongoDB instance, either local or MongoDB Atlas.
- Git.
- Optional: Razorpay credentials for the payment workflow; Twilio credentials and sender configuration for SMS/WhatsApp reminders.

## 7. Installation and Setup

### Clone the repository

```bash
git clone https://github.com/pushkar-baravkar/MediPulse.git
cd MediPulse
```

### Install dependencies

Run `npm ci` once in each directory:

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

### Configure the backend

Create `server/.env` locally. There is no checked-in server environment template. For a local MongoDB instance, a starting configuration is:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medipulse
JWT_SECRET=<replace-with-a-long-random-secret>
FRONTEND_URLS=http://localhost:5173,http://localhost:5174
```

Replace the JWT placeholder before starting the server. For MongoDB Atlas, use your own connection URI in `MONGO_URI` and ensure the database user and network access are configured in Atlas. Do not commit `.env` files or put real credentials in documentation.

The backend defaults to port `3000` when `PORT` is omitted. Both frontend environment examples use port `5000`; either set `PORT=5000` as above or set each frontend's `VITE_API_BASE_URL` to the actual backend address.

Additional backend variables used by the code:

| Variable | When it is needed |
| --- | --- |
| `MONGO_URI_FALLBACK` | Optional non-SRV MongoDB URI fallback for an SRV DNS lookup failure. |
| `FRONTEND_URL`, `FRONTEND_URLS` | Optional browser origins added to the CORS allowlist; `FRONTEND_URLS` accepts comma-separated origins. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Optional Razorpay order creation and payment verification. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SMS_FROM`, `TWILIO_WHATSAPP_FROM` | Optional SMS and WhatsApp appointment reminders. |
| `REMINDER_LEAD_MINUTES`, `REMINDER_SCAN_INTERVAL_MS` | Optional reminder scheduling settings. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Admin seeding configuration; credentials are required by `npm run seed:admin:credentials`. |

### Configure both frontends

Each frontend directory contains an `.env.example`. Copy it to `.env.local` in that same directory, or create `.env.local` with the following local API URL:

```dotenv
VITE_API_BASE_URL=http://localhost:5000
```

This setting is needed in both `client/doctor-frontend` and `client/doctor-admin` when the backend listens on port `5000`. Keep any real secrets out of frontend variables; Vite variables are delivered to the browser.

### Start the backend and frontends

Start each command in its own terminal, from the indicated directory:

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

The backend connects to MongoDB before it starts listening. Open the local URLs printed by Vite in each terminal. The Vite development ports above are included in the backend's local CORS allowlist.

To create or update an admin user, configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` and run `npm run seed:admin:credentials` from `server`. Store the credentials securely and do not commit them.

## 8. Security and Error Handling

- API authentication uses Bearer JWTs. Middleware enforces role permissions and, for supported resources, owner-or-role access.
- Passwords are hashed with `bcrypt`; plaintext passwords should never be stored or committed.
- CORS allows configured frontend origins and the local development origins declared by the server.
- The backend has shared 404 and error middleware. It handles malformed JSON, duplicate-key conflicts, Mongoose validation/cast errors, and other HTTP errors; unexpected server errors are logged and returned with a generic message.
- The frontend clears its stored session and redirects to login after an authenticated request receives `401`.
- The current browser clients store their JWT in `localStorage`. Treat this as a security trade-off: do not use shared or untrusted devices for sensitive accounts.
- Socket.IO clients send a user ID and role when registering. The current server registration handler uses those client-provided values to assign rooms; room membership should not be treated as authorization. Add server-side socket token verification and authorization before relying on rooms to protect sensitive events.
- Use HTTPS, restricted CORS origins, protected database credentials, and appropriately secured upload storage in any deployment. The repository alone does not establish production readiness.

## 9. Testing and Quality Checks

The backend tests use Node's built-in test runner. Run all existing tests from `server`:

```bash
node --test
```

Run the emergency geolocation tests by themselves:

```bash
node --test tests/emergencyGeo.test.js
```

The emergency geolocation tests cover numeric coordinate parsing, missing/out-of-range coordinates, positive search radii, bounding-box fallback behavior around the antimeridian, distance calculation, and middleware rejection of invalid coordinates.

The backend's `npm test` script is currently a placeholder that exits with an error; use `node --test` instead. Each frontend defines `lint` and `build` scripts:

```bash
npm run lint
npm run build
```

Run those commands from either frontend directory.

## 10. Screenshots and Demonstration

### 1. Home Page
![MediPulse Home Page](docs/screenshots/home-page.png)

### 2. Patient Dashboard
![Patient Dashboard](docs/screenshots/patient-dashboard.png)

### 3. Doctor Dashboard
![Doctor Dashboard](docs/screenshots/doctor-dashboard.png)

### 4. Hospital Dashboard
![Hospital Dashboard](docs/screenshots/hospital-dashboard.png)

### 5. Ambulance Dashboard
![Ambulance Dashboard](docs/screenshots/ambulance-dashboard.png)

### 6. Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

## 11. AI-Assisted Development Experience

AI tools were used during development to analyze the existing application, identify improvement opportunities, and assist with implementation.

### How Code0 Was Used

Code0 was primarily used for architecture analysis, codebase understanding, and identifying potential improvements.

The following four tasks were explored using Code0:

1. **Centralized Error Handling:** Analyze backend error-handling practices and recommend a consistent API error-handling mechanism.
2. **Authentication Improvements:** Identify expired-session and unauthorized-request handling issues.
3. **Emergency Geolocation:** Analyze ambulance location lookup and recommend stronger coordinate validation and fallback handling.
4. **Testing and Reliability:** Identify important emergency geolocation scenarios and recommend focused automated tests.

### Implementation Experience

Based on the analysis and recommendations, improvements were implemented in the project. GitHub Copilot assisted with code implementation and development.

Code0 was used for analysis and recommendations; it did not directly implement application code. This workflow helped improve my understanding of AI-assisted software development, debugging, code quality, and system reliability.

## 12. Future Improvements

- Validate Socket.IO connections and room membership with server-side authentication and role checks.
- Add explicit JWT lifetime/refresh policy and expand automated tests around session lifecycle behavior.
- Extend emergency geolocation tests with service/API-level cases, in addition to the current focused utility and middleware tests.
- Replace the backend test placeholder with a documented test script and add broader integration coverage.
- Add a safe backend environment template and keep local backend/frontend port defaults consistent.
- Assess durable upload storage, operational monitoring, backup, and privacy controls before any production deployment.

## 13. Author and Project Links

- **Project:** MediPulse
- **GitHub Repository:** [pushkar-baravkar/MediPulse](https://github.com/pushkar-baravkar/MediPulse)
- **Live Demo:** [https://medi-pulse-client.vercel.app/](https://medi-pulse-client.vercel.app/)
- **Repository Owner:** [Pushkar Baravkar](https://github.com/pushkar-baravkar)
