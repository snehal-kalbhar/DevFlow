# DevFlow
### Developer Issue & Resolution Management System

DevFlow is a MERN stack application that helps software development teams manage projects, report technical issues, assign responsibilities, track progress, and maintain discussions and activity history in one centralized platform.

**Project Status:** Working MVP
**Repository:** https://github.com/snehal-kalbhar/DevFlow

---

## 1. Problem Statement

Software development teams often manage bugs and technical issues through separate communication channels, messages, and informal discussions.

This can lead to:
- Unclear issue ownership.
- Difficulty tracking issue status and priority.
- Scattered discussions and updates.
- Lack of a centralized record of issue resolution.

DevFlow addresses this problem by providing a centralized system for project-based issue tracking and collaboration.

## 2. Features Implemented

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Session restoration and logout.

### Project Management
- Create projects.
- View projects associated with the logged-in user.
- View project details.
- Update project information.
- Archive projects.
- Project membership and role-based permissions.

### Issue Management
- Create issues within projects.
- Automatically generate issue keys.
- Assign issues to project members.
- Set issue priorities:
  - Low
  - Medium
  - High
  - Critical
- Track issue statuses:
  - Open
  - In Progress
  - Resolved
  - Closed
- View issue details and associated users.

### Comments and Activity History
- Add comments to issues.
- View issue discussions.
- View activity history.
- Record important issue events.
- Prevent new comments on archived projects.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| HTTP Client | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Security | Helmet, CORS |
| Development | VS Code, Code0 |
| Version Control | Git, GitHub |

## 4. System Architecture

DevFlow follows a client-server architecture.

```text
       React Frontend
             |
             | HTTP / REST API
             | Axios + JWT
             |
       Express Backend
             |
       Authentication
        Middleware
             |
          Routes
             |
        Controllers
             |
          Mongoose
             |
        MongoDB Atlas
```

### Backend Architecture

The backend follows a modular structure:

- **Config:** Database connection and configuration.
- **Models:** MongoDB schemas and relationships.
- **Controllers:** Request handling and business logic.
- **Routes:** REST API endpoint definitions.
- **Middleware:** Authentication, authorization, and error handling.

### Database Models

| Model | Responsibility |
|---|---|
| User | User accounts and authentication |
| Project | Project information and ownership |
| ProjectMember | Project membership and roles |
| Issue | Issue details, status, and assignment |
| Comment | Issue discussions |
| ActivityLog | Issue activity records |

## 5. Project Structure

```text
DevFlow/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── projects/
│       │   └── issues/
│       └── services/
│
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       └── routes/
│
├── .gitignore
└── README.md
```

## 6. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or compatible MongoDB deployment
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/snehal-kalbhar/DevFlow.git
cd DevFlow
```

### Step 2: Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
```

Replace the database connection string and JWT secret with your own values.

Never commit your `.env` file or expose credentials publicly.

### Step 3: Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### Step 4: Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Optionally, create a `.env` file inside `client`:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend already uses this API URL as its default.

### Step 5: Start the Frontend

From the `client` directory:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## 7. Main Application Workflow

1. Register a new user account.
2. Log in to DevFlow.
3. Create a project.
4. Open the project details page.
5. Create an issue with a title, description, and priority.
6. Assign the issue to a project member.
7. Update its status as work progresses.
8. Add comments to discuss the issue.
9. Review the activity history to understand previous updates.

## 8. Application Screenshots

### Login Page
![DevFlow Login](docs/screenshots/Login.png)

### Registration Page
![DevFlow Registration](docs/screenshots/register.png)

### Project Creation
![Project Creation](docs/screenshots/Project_Creation.png)

### Project Issues
![Project Issues](docs/screenshots/Project_Issues.png)

### Discussion and Activity History
![Discussion and Activity](docs/screenshots/Discussion_Activity.png)


## 8. Testing and Verification

The following workflows have been manually tested during development:

| Test Area | Verification |
|---|---|
| User registration | Successful |
| User login | Successful |
| JWT-protected access | Verified |
| Session restoration | Verified |
| Project creation and listing | Successful |
| Project details | Successful |
| Issue creation | Successful |
| Issue status and priority updates | Successful |
| Comment creation | Successful |
| Comment and activity history retrieval | Successful |
| Frontend ESLint | Passed |
| Frontend production build | Passed |
| Git working tree | Clean after commits |

The frontend was validated using:

```bash
npm run lint
npm run build
```

These checks validate frontend code quality and production compilation. They are not a substitute for a complete automated integration test suite.

## 9. AI-Assisted Development – Code0

Code0 was used as an AI-assisted development and code-review tool. Its output was reviewed independently rather than accepted without verification.

### Activity 1: Repository Architecture Inspection

- **Task:** Inspect the initial repository structure and understand the existing architecture.
- **Code0 contribution:** Identified project directories, dependencies, and missing implementation components.
- **Independent verification:** Compared its findings with the actual repository and package configuration.
- **Outcome:** Established the initial implementation plan and identified missing components.

### Activity 2: Authentication Security Review

- **Task:** Review authentication and authorization implementation.
- **Code0 contribution:** Examined password hashing, JWT handling, protected routes, and potential security improvements.
- **Independent verification:** Checked the authentication middleware, controllers, and actual authentication workflows.
- **Outcome:** Improved understanding of authentication security considerations and identified areas for future hardening.

### Activity 3: Authorization and Business Logic Review

- **Task:** Review project membership, issue assignment, archived-project behavior, and activity tracking.
- **Code0 contribution:** Identified business-rule inconsistencies and missing activity records.
- **Independent verification:** Compared the findings with controller logic, database models, and tested workflows.
- **Outcome:** Corrected the comment length validation mismatch and prevented comments from being added to archived projects.

**Development approach:** AI-assisted analysis was used to support implementation and review. Final decisions, code changes, and functional verification were performed by the developer.

## 10. Known Limitations and Future Improvements

The current version is a working MVP. The following improvements are planned:

- Project member invitation and management interface.
- Dashboard statistics and visual analytics.
- Frontend search and filtering controls.
- Pagination for large issue and activity lists.
- More comprehensive automated unit and integration tests.
- Improved validation and centralized error handling.
- More robust issue-key generation under concurrent requests.
- Deployment and production monitoring.
- Enhanced account security, including login rate limiting and token revocation.

## 11. Future Scope

DevFlow can be extended into a more complete engineering collaboration platform with:

- Real-time notifications.
- GitHub integration.
- Email notifications.
- Issue attachments.
- Team activity analytics.
- Configurable project workflows.

## 12. Author

Developed as a MERN stack software development project.

**GitHub:** https://github.com/snehal-kalbhar
