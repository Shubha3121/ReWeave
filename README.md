# ReWeave – Textile Waste Recovery and Material Reuse System

**Academic Project for Object-Oriented Analysis and Development (OOAD)**  
**Aligned with United Nations Sustainable Development Goal (SDG) 12: Responsible Consumption and Production (Target 12.5)**

---

## 1. Project Overview

**ReWeave** is a clean, responsive full-stack platform designed to divert post-consumer and pre-consumer textile waste from landfills into verified circular economy loops. 

To eliminate operational complexity, the architecture is streamlined around **two primary user roles** with an **immediate recovery model**:
1. **Textile Donor**: Households, tailoring units, and apparel shops register textile waste, track pickup milestones, and inspect their personal environmental contribution.
2. **Material Collector**: Unified operations role that manages field pickups, verifies actual scale weights in kilograms, and **immediately registers batches as Recovered** with designated community outcomes (donation, repair, upcycling, recycling), browses material inventory, and monitors real-time sustainability reports with CSV export.

### Core Architecture Principle: Direct Recovery upon Collection
Instead of complex intermediate stages (such as separate allocation queues, secondary inspect delays, and fragmented recovery units), **once a material is collected by the collector, it is immediately registered as `Recovered`**. 100% of verified collected textiles are diverted from landfill directly into circular outcomes.

---

## 2. Technology Stack

- **Frontend**: React.js (v18.3) with Vite bundler
- **Styling**: Tailwind CSS with custom earthy and forest palette
- **Data Visualization**: Recharts (bar charts, line charts, pie charts)
- **Icons**: Lucide React
- **Backend**: Python (v3.13) with Flask RESTful APIs
- **Database**: MongoDB with PyMongo (with transparent in-memory mock engine fallback for zero-dependency execution)
- **Authentication**: Stateless JSON Web Tokens (JWT) & bcrypt cryptographic password hashing (12 rounds)
- **Architecture**: Domain-Driven Design (DDD), Modular Object-Oriented Architecture, Repository Pattern

---

## 3. Project Structure

```
ReThread/
├── run_backend.bat                 # 1-Click Windows Backend Launcher
├── run_frontend.bat                # 1-Click Windows Frontend Launcher
├── backend/
│   ├── app.py                      # Flask Application entrypoint & blueprints
│   ├── config.py                   # Configuration & environment variables
│   ├── database.py                 # PyMongo DB client & DatabaseManager singleton
│   ├── requirements.txt            # Python dependencies
│   ├── seed_data.py                # Database seeder with realistic demo data
│   ├── test_workflow.py            # Automated 2-role workflow test suite
│   ├── models/                     # Domain Entities (OOAD Core)
│   │   ├── __init__.py
│   │   ├── user.py                 # User base class, Donor, Collector (Polymorphic)
│   │   ├── textile_batch.py        # TextileBatch entity & direct recovery lifecycle
│   │   ├── textile_category.py     # TextileCategory entity
│   │   ├── recovery_record.py      # RecoveryRecord audit entity
│   │   └── notification.py         # In-app notification entity
│   ├── patterns/                   # Gang of Four (GoF) Design Patterns
│   │   ├── __init__.py
│   │   ├── factory.py              # UserFactory (Creational)
│   │   ├── strategy.py             # ClassificationStrategy (Behavioral)
│   │   ├── observer.py             # NotificationSubject & Observers (Behavioral)
│   │   └── repository.py           # Base & Concrete Repositories (Architectural)
│   ├── routes/                     # REST API Blueprints
│   │   ├── __init__.py
│   │   ├── auth_routes.py          # /api/auth (Login, Register, Profile, RBAC)
│   │   ├── batch_routes.py         # /api/batches (Register, Collect & Recover)
│   │   ├── stats_routes.py         # /api/stats (Sustainability Metrics & CSV)
│   │   └── notification_routes.py  # /api/notifications
│   └── utils/
│       ├── __init__.py
│       ├── auth_middleware.py      # JWT validation & role enforcement
│       └── validators.py           # Domain boundary & type validators
├── frontend/                       # React 18 + Vite + Tailwind CSS
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                 # Streamlined 2-role router
│       ├── index.css
│       ├── api/                    # Centralized HTTP Client
│       │   ├── client.js
│       │   └── index.js
│       ├── context/                # Global React State
│       │   ├── AuthContext.jsx
│       │   └── NotificationContext.jsx
│       ├── components/             # Reusable UI Components
│       │   ├── Navbar.jsx          # Top navigation & 1-click demo switcher
│       │   ├── Sidebar.jsx         # Role-specific workspaces
│       │   ├── Footer.jsx
│       │   ├── StatusBadge.jsx     # Visual stage indicators
│       │   ├── Timeline.jsx        # 3-milestone visual progress bar
│       │   ├── StatCard.jsx
│       │   ├── Modal.jsx
│       │   ├── Toast.jsx
│       │   └── EmptyState.jsx
│       └── pages/
│           ├── public/             # Landing, About, HowItWorks, Login, Register
│           ├── donor/              # Dashboard, RegisterBatch, Donations, Track, Impact
│           ├── collector/          # Dashboard, PickupsQueue
│           └── admin/              # InventoryPage, ReportsPage
└── README.md
```

---

## 4. Simplified 3-State Batch Lifecycle

The batch lifecycle is defined by **three transparent states**:

```
[ 1. Available ] 
       │ (When registered by the donor)
       ▼ 
[ 2. Booked ] 
       │ (When the collector has scheduled the pickup)
       ▼ 
[ 3. Recovered ] 
         (When the material is picked up & verified on-site)
```

- **State 1: `Available` (Registered by Donor)**: The donor submits textile waste details (fiber type, estimated kg, condition, source, and pickup address). The batch is registered and immediately marked `Available` for collection.
- **State 2: `Booked` (Scheduled for Pickup)**: The collector/recoverer reviews available donations, books the pickup route, and schedules the collection date.
- **State 3: `Recovered` (Picked Up & Diverted)**: The collector physically weighs the material with calibrated scales and marks it collected. The batch is **registered directly as `Recovered`**, 100% diverted from landfill into community donation, repair, upcycling, or recycling!

### Recovered Materials Section
The **Recovered Materials** inventory displays **only batches in the `Recovered` state by default**, guaranteeing unrecovered or pending clothes never mix with verified recovered inventory. Quick tabs allow collectors to filter by `Recovered`, `Booked`, `Available`, or `All`.

---

## 5. Object-Oriented Analysis & Design (OOAD) Principles

### A. Encapsulation & Information Hiding
- Sensitive domain attributes (such as `_password_hash`, `_collected_quantity_kg`, `_status`) are protected with private prefixes.
- Data access is mediated through explicit getters and domain transaction methods (`mark_collected()`, `update_details()`).
- Password hashes are automatically stripped before JSON transmission over REST APIs.

### B. Inheritance
- The base class `User` encapsulates common identity properties (`user_id`, `name`, `email`, `phone`, `password_hash`, `created_at`).
- Specialized subclasses inherit all security and identity attributes:
  - `Donor`: Manages donation history and personal circular contribution.
  - `Collector`: Unified operations role managing pickups, verified scale weights, and immediate circular recovery registration.

### C. Polymorphism
- The base `User` class declares the abstract method `get_dashboard(db_context)`.
- Concrete subclasses implement their own polymorphic version:
  - `Donor.get_dashboard()` computes batches donated, total registered kg, pending pickups, and personal diverted kg.
  - `Collector.get_dashboard()` returns scheduled pickups count, verified collected/recovered volume, and global platform recovery rate.
- The REST route `/api/auth/dashboard` dynamically dispatches to the correct subclass method without conditional role branching.

### D. Association & Aggregation
- **Association**: `Collector` connects textile batches with community destinations and circular beneficiaries.
- **Aggregation**: A `TextileBatch` aggregates multiple `RecoveryRecord` and `StatusHistory` audit entries. If a user updates their profile or account, historical batch records and audit logs remain permanently preserved.

---

## 6. Gang of Four (GoF) Design Patterns

| Design Pattern | Location | Academic Justification & Purpose |
| :--- | :--- | :--- |
| **Factory Pattern** | `backend/patterns/factory.py` (`UserFactory`) | Centralizes role-based user creation. Enforces security rules ensuring registration instantiates either `Donor` or `Collector`. |
| **Strategy Pattern** | `backend/patterns/strategy.py` (`ClassificationStrategy`) | Implements interchangeable, rule-based textile classification algorithms without external AI/ML dependencies: `ConditionBasedClassificationStrategy` evaluates wear, while `MaterialSpecificClassificationStrategy` adjusts for fiber properties (e.g. Denim vs Silk). |
| **Observer Pattern** | `backend/patterns/observer.py` (`NotificationSubject`) | Decouples status transitions from side-effects. Observers automatically generate in-app user notifications and append immutable records into `status_history`. |
| **Repository Pattern** | `backend/patterns/repository.py` (`BaseRepository`) | Isolates database queries from domain entities and REST blueprints. Implements atomic updates preventing race conditions and negative inventory. |

---

## 7. Pre-Configured Demo Accounts (1-Click Login)

For evaluation and demonstration, the platform includes pre-seeded demo accounts accessible via the **Demo Switcher** in the navbar:

| Role | Email | Password | Display Name & Function |
| :--- | :--- | :--- | :--- |
| **Textile Donor** | `donor@reweave.org` | `Password123!` | Sophia Vance (Household & Studio Donor) |
| **Material Collector** | `collector@reweave.org` | `Password123!` | Marcus Sterling (Pickup & Immediate Recovery) |

---

## 8. Installation & Quick Start Guide

### Note on Windows Workspace Location
On Windows machines with OneDrive backup enabled, navigate directly to:
```powershell
cd "C:\Users\ammus\OneDrive\Desktop\ReThread"
```

### Option A: 1-Click Launchers (Easiest)
In File Explorer, simply double-click:
1. `run_backend.bat` (starts Flask API and seeds demo data)
2. `run_frontend.bat` (starts React Vite dev server)

---

### Option B: Terminal (PowerShell)

**Terminal 1 — Backend (Flask API):**
```powershell
cd "C:\Users\ammus\OneDrive\Desktop\ReThread\backend"
python seed_data.py
python app.py
```
*API runs on `http://127.0.0.1:5000` (automatically initializes in-memory database fallback if MongoDB daemon is not running).*

**Terminal 2 — Frontend (React + Vite):**
```powershell
cd "C:\Users\ammus\OneDrive\Desktop\ReThread\frontend"
npm.cmd run dev
```
*Open `http://localhost:5173` in your browser.*

---

## 9. Streamlined End-to-End Workflow Demonstration

1. **Donor Registers Textile Waste (Status &rarr; `Available`)**:
   - Log in as `donor@reweave.org` (or click 1-Click Demo).
   - Go to "Register Waste". Enter 20 kg of Cotton in "Good condition" with pickup address and date. Submit.
   - Batch status is **`Available`** (ready and waiting for collection).

2. **Collector Schedules Pickup (Status &rarr; `Booked`)**:
   - Log in as `collector@reweave.org`.
   - Go to "Pickups & Collection". Under "Available for Pickup", click **"Book Pickup"**.
   - Batch status transitions to **`Booked`** (pickup route confirmed).

3. **Collector Verifies Scale Weight On-Site (Status &rarr; `Recovered`)**:
   - When the material is collected, click **"Pick Up & Mark Recovered"**.
   - Enter the verified scale weight (e.g., 20 kg), select the circular pathway (e.g., "Donation"), and submit.
   - Batch status **immediately transitions to `Recovered`**!

4. **Donor Tracks Milestone & Outcome**:
   - Switch back to `donor@reweave.org`.
   - Go to "My Donations" &rarr; "Track".
   - The visual 3-milestone timeline shows all stages complete (`Available` &rarr; `Booked` &rarr; `Recovered`).
   - The card displays:
     - **Recovery Status**: `Recovered (Diverted from Landfill)`
     - **Verified Recovered**: `20 kg`
     - **Destination**: `Community Reuse & Distribution Hub`
   - Open "Personal Impact" to see kilograms diverted and CO₂ equivalent saved.

5. **Collector Inspects Real-Time Sustainability Metrics**:
   - Open "Recovered Materials": Only verified `Recovered` batches are listed here!
   - Go to "Sustainability Reports":
     - View the real-time Recovery Rate formula:
       $$\text{Recovery Rate} = \left(\frac{20\text{ kg recovered}}{20\text{ kg collected}}\right) \times 100 = 100\%$$
     - Export reports as CSV with one click.

---

## 10. Automated Test Suite

To verify the streamlined workflow programmatically, run the automated test suite:
```powershell
cd "C:\Users\ammus\OneDrive\Desktop\ReThread\backend"
python -m unittest test_workflow.py
```

**Output:**
```
=======================================================
TESTING STREAMLINED 2-ROLE WORKFLOW: DONOR & COLLECTOR
=======================================================
  ✓ Donor registered successfully
  ✓ Collector registered successfully
  ✓ Donor registered batch (20 kg)
  ✓ Collector verified pickup: immediately registered as Recovered (20 kg)
  ✓ Donor tracks batch: Status is Recovered, Destination visible
  ✓ Sustainability Recovery Rate = 100.0% (20 kg recovered / 20 kg collected)
  ✓ Polymorphic dashboards verified for Donor & Collector
=======================================================
2-ROLE STREAMLINED WORKFLOW TEST PASSED WITH 100% SUCCESS!
=======================================================
```

---

## 11. Key REST API Endpoints

| Endpoint | Method | Role | Description |
| :--- | :---: | :--- | :--- |
| `/api/auth/register` | `POST` | Public | Register new Donor or Collector. |
| `/api/auth/login` | `POST` | Public | Authenticate user and issue signed JWT. |
| `/api/auth/dashboard` | `GET` | Authenticated | Polymorphic dashboard metrics for current role. |
| `/api/batches/register` | `POST` | Donor | Register new textile batch. |
| `/api/batches/my-donations` | `GET` | Donor | List batches submitted by current donor. |
| `/api/batches/<id>/collect` | `PUT` | Collector | Verify physical scale weight and **immediately mark as Recovered**. |
| `/api/batches/inventory` | `GET` | Collector | Searchable inventory with filters. |
| `/api/stats/sustainability` | `GET` | Public | Real calculated metrics and recovery rate. |
| `/api/stats/charts` | `GET` | Public | Aggregated chart datasets for Recharts. |
| `/api/stats/export-csv` | `GET` | Collector | Export audit report as CSV. |

---

## 12. United Nations SDG 12 Alignment

ReWeave directly supports **United Nations Sustainable Development Goal 12: Ensure sustainable consumption and production patterns**, specifically:
- **Target 12.5**: Substantially reduce waste generation through prevention, reduction, recycling, and reuse.
- **Mathematical Recovery Metric**:
  $$\text{Recovery Rate} = \left(\frac{\text{Verified Quantity Successfully Recovered (kg)}}{\text{Total Physical Quantity Collected (kg)}}\right) \times 100$$
- All metrics are calculated deterministically from database transactions, ensuring zero greenwashing or fabricated impact claims.

---
*Created for Object-Oriented Analysis and Development (OOAD) Academic Curriculum.*
