# Smart Property Management System

A role-based property management platform designed to streamline maintenance requests, dispatch operations, asset management, and financial reporting.

---

## Project Overview

Smart Property Management System is a web-based application that allows residents, property managers, dispatchers, technicians, and finance staff to collaborate through a unified maintenance workflow.

The system focuses on:

* Maintenance Ticket Management
* Work Order Dispatching
* Repair Tracking
* Resident Feedback
* Financial Reporting
* Asset Management

---

## Core Workflow

Resident submits repair request

↓

Ticket created (Pending)

↓

Dispatcher assigns technician

↓

Ticket becomes Assigned

↓

Technician starts repair

↓

Ticket becomes In Progress

↓

Technician completes repair

↓

Ticket becomes Waiting Feedback

↓

Resident confirms completion

↓

Ticket becomes Completed

---

## User Roles

### Resident

Responsibilities:

* Submit repair requests
* Track ticket status
* Provide repair feedback

Accessible Pages:

* Resident Portal
* My Tickets
* Feedback Center

---

### Property Manager

Responsibilities:

* Monitor system operations
* Review maintenance performance
* Manage property assets

Accessible Pages:

* Dashboard
* Ticket Center
* Asset Management

---

### Dispatcher

Responsibilities:

* Review pending tickets
* Assign technicians
* Monitor dispatch status

Accessible Pages:

* Ticket Center
* Dispatch Center

---

### Technician

Responsibilities:

* View assigned jobs
* Update repair progress
* Record repair costs

Accessible Pages:

* Technician Portal

---

### Finance Staff

Responsibilities:

* Review maintenance expenses
* Generate monthly reports
* Monitor payment status

Accessible Pages:

* Finance Center

---

## System Modules

### Dashboard

Provides high-level operational statistics:

* Total Tickets
* Pending Tickets
* In Progress Tickets
* Completed Tickets
* Total Maintenance Cost
* Abnormal Assets

---

### Resident Portal

Allows residents to submit maintenance requests.

Ticket Fields:

* Name
* Room Number
* Phone
* Problem Type
* Description
* Priority

---

### Ticket Center

Centralized ticket management.

Features:

* View all tickets
* Search tickets
* Filter by status
* Filter by priority
* View ticket details

---

### Dispatch Center

Handles technician assignment.

Features:

* View pending tickets
* Assign technicians
* Update ticket status

---

### Technician Portal

Repair execution interface.

Features:

* View assigned work orders
* Start repair
* Update progress
* Record repair notes
* Submit repair costs

---

### Feedback Center

Resident acceptance and evaluation.

Features:

* Confirm completion
* Submit rating
* Provide feedback

---

### Finance Center

Financial reporting module.

Features:

* Material cost tracking
* Labor cost tracking
* Total cost reporting
* Monthly financial reports

---

### Asset Management

Property asset lifecycle management.

Supported Assets:

* Elevator
* Air Conditioner
* Fire Equipment
* Camera
* Water Pump
* Parking Gate

Features:

* Asset inventory
* Status management
* Maintenance scheduling

---

## Ticket Status Lifecycle

| Status           | Description                   |
| ---------------- | ----------------------------- |
| Pending          | Waiting for processing        |
| Assigned         | Assigned to technician        |
| In Progress      | Repair in progress            |
| Waiting Feedback | Waiting resident confirmation |
| Completed        | Finished successfully         |
| Rejected         | Rework required               |

---

## Data Models

### Ticket

```ts
interface Ticket {
  id: string;
  residentName: string;
  room: string;
  phone: string;
  type: string;
  description: string;
  priority: string;
  status: string;
  worker: string;
  materialCost: number;
  laborCost: number;
  rating: number;
  feedback: string;
  createdAt: string;
}
```

### Worker

```ts
interface Worker {
  id: string;
  name: string;
  skill: string;
  status: string;
}
```

### Asset

```ts
interface Asset {
  id: string;
  name: string;
  location: string;
  status: string;
  nextMaintenanceDate: string;
}
```

---

## Development Strategy

### Phase 1

Independent module development

* No database required
* Use mock data
* Focus on UI and workflow

### Phase 2

System integration

* Shared data source
* API connection
* Cross-module synchronization

### Phase 3

Final demonstration

1. Resident Login
2. Submit Repair Request
3. Manager Reviews Ticket
4. Dispatcher Assigns Technician
5. Technician Repairs Issue
6. Resident Confirms Completion
7. Finance Reviews Costs
8. Manager Reviews Assets

---

## Team Structure

| Member | Module            |
| ------ | ----------------- |
| #1     | Dashboard         |
| #2     | Resident Portal   |
| #3     | Ticket Center     |
| #4     | Dispatch Center   |
| #5     | Technician Portal |
| #6     | Feedback Center   |
| #7     | Finance Center    |
| #8     | Asset Management  |

---

## Future Enhancements

* Database Integration
* Real-Time Notifications
* Mobile Application
* AI Maintenance Assistant
* Predictive Asset Maintenance
* Automated Financial Reports
