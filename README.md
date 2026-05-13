# ChamaShwari

A web-based chama management application built for Kenyan informal savings groups. ChamaShwari enables members to manage contributions, loans, and meetings digitally, while giving group officials the tools to oversee finances and member activity in real time.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [Deployment](#deployment)
- [Versioning](#versioning)
- [Contributing](#contributing)

---

## Overview

Many informal savings groups in Kenya still rely on handwritten records, WhatsApp messages, and verbal agreements to manage contributions, loans, and meetings. This leads to financial disputes, lost records, lack of accountability, and difficulty tracking member performance over time.

ChamaShwari solves this by providing a single, simple platform built specifically for how Kenyan chamas operate, with separate functionality for members and group officials.

---

## Features

### Member Features

- Register and log in with email and password or Google
- Create a new chama or join one using an invite code
- Record and track personal contribution history
- Submit loan requests with a reason and amount
- View loan status updates in real time
- View meeting schedules, minutes, and announcements

### Admin Features

- Create and configure a chama with contribution amount and frequency
- Share a unique invite code with members
- View all member contributions in real time
- Approve, reject, or mark loans as repaid
- Post meeting schedules, minutes, and announcements

---

## Tech Stack

- Frontend - React 19, Vite
- Styling - Tailwind CSS v4
- Routing - React Router v7
- Authentication - Firebase Authentication
- Database - Cloud Firestore
- Testing - Jest, React Testing Library
- CI/CD - GitHub Actions
- Hosting - Vercel

---

## Project Structure

```text
src/
├── pages/          — All page-level components
├── components/     — Reusable UI components
├── context/        — React context providers
├── routes/         — Route definitions and route guards
├── services/       — Firebase configuration and initialization
├── hooks/          — Custom React hooks
├── utils/          — Shared utility functions
└── tests/          — Jest and React Testing Library test files
└── mocks/  — Module mocks for Firebase and static assets

```

---

## Getting Started

### Prerequisites

- Node.js 20 or higher
- npm 9 or higher
- A Firebase project with Authentication and Firestore enabled

### Installation

Clone the repository:

```bash
git clone https://github.com/your-username/chamaswari.git
cd chamaswari
```

Install dependencies:

```bash
npm install
```

Set up environment variables:

```bash
cp .env.example .env
```

Fill in your Firebase project credentials in the `.env` file. See the [Environment Variables](#environment-variables) section for details.

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## Environment Variables

Create a `.env` file at the root of the project based on `.env.example`. All variables are required.

- `VITE_FIREBASE_API_KEY` - Firebase project API key |
- `VITE_FIREBASE_AUTH_DOMAIN` - Firebase authentication domain |
- `VITE_FIREBASE_PROJECT_ID` - Firebase project ID |
- `VITE_FIREBASE_STORAGE_BUCKET` - Firebase storage bucket |
- `VITE_FIREBASE_MESSAGING_SENDER_ID` - Firebase messaging sender ID |
- `VITE_FIREBASE_APP_ID` - Firebase application ID |

These variables are prefixed with `VITE_` so that Vite exposes them to the client at build time. Never commit your `.env` file to version control.

For CI/CD, these values are stored as GitHub Actions repository secrets and injected at build time. See the [Deployment](#deployment) section for details.

---

## Available Scripts

- `npm run dev` - Start the local development server |
- `npm run build` - Build the app for production |
- `npm run preview` - Preview the production build locally |
- `npm test` - Run all tests |
- `npm run test:watch` - Run tests in watch mode |
- `npm run test:coverage` - Run tests and generate a coverage report |

---

## Testing

ChamaShwari uses Jest and React Testing Library. The test suite targets a minimum of 30% coverage across statements, branches, functions, and lines.

### Running Tests

```bash
npm test
```

### Running with Coverage

```bash
npm run test:coverage
```

### Test Structure

Tests are located in `src/tests/` and mirror the source structure:

```
src/tests/
├── auth/           — Auth context tests
├── components/     — Component tests
├── pages/          — Page-level tests
├── routes/         — Routing and route guard tests
└── mocks/      — Shared mocks for Firebase and file assets
```

---

### Coverage Thresholds

The following minimum thresholds are enforced and will fail the pipeline if not met:

- Statements - 30%
- Branches - 30%
- Functions - 30%
- Lines - 30%

### Mocking Strategy

Firebase modules are mocked at the test level to isolate component logic from external services. The `src/tests/__mocks__/` directory contains shared file mocks used across multiple test files.

---

## Deployment

ChamaShwari is deployed via a GitHub Actions CI/CD pipeline to Vercel. The pipeline consists of three sequential jobs.

### Pipeline Flow

```
Push to main
|
v
Run Tests — Jest with coverage thresholds enforced
|
v
Build App — Vite build with Firebase environment variables
|
v
Deploy to Vercel — Production deployment via Vercel CLI
|
v
Create GitHub Release — Semantic version tag created if new
```
