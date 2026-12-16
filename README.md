# 📚 SyllabusAI – AI-Powered Study Planner

An intelligent AI-powered study planner that transforms your syllabus into a personalized learning roadmap. Upload your syllabus, generate structured study plans, track your progress, and prepare smarter with AI-powered learning assistance.

## 🚀 About the Project

**SyllabusAI** is a MERN stack-based web application designed to help students manage their academic preparation efficiently.

The platform uses AI to analyze uploaded syllabi and generate personalized study plans based on available study time and learning requirements. It helps students organize topics, manage daily study schedules, revise important concepts, and improve their preparation.

## ✨ Key Features

- **AI-Powered Syllabus Analysis:** Automatically analyzes uploaded syllabus content using Gemini AI.
- **Multiple Input Formats:** Upload PDF and DOCX files or enter syllabus content manually.
- **Smart Study Plan Generation:** Generates personalized study schedules based on syllabus topics and available study hours.
- **Study Plan Management:** Create, view, manage, and delete saved study plans.
- **Firebase Authentication:** Secure authentication with email/password and Google login.
- **Forgot Password:** Reset account passwords through Firebase password-reset emails.
- **Study Reminders:** Get reminders for scheduled learning activities.
- **Push Notifications:** Receive browser notifications for important study activities.
- **AI Study Assistant:** Get AI-powered assistance with learning and understanding topics.
- **Revision Support:** Organize topics for effective revision.
- **Quiz Generation:** Generate quizzes to evaluate your understanding.
- **Responsive Dashboard:** Modern dashboard with dark and light theme support.

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- JavaScript
- Axios
- React Router DOM
- Firebase Authentication

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- RESTful APIs

### AI Integration

- Google Gemini API

### Additional Technologies

- Firebase Authentication
- Web Push Notifications
- VAPID
- JWT / Authentication Middleware
- Multer (File Uploads)

## 🏗️ Project Architecture

```text
SyllabusAI/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── services/
│       ├── hooks/
│       ├── assets/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   └── server.js
│
├── .gitignore
└── README.md
```

*Note: The directory structure is illustrative. Adjust it to match your actual repository.*

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/SyllabusAI.git
```

```bash
cd SyllabusAI
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_SUBJECT=mailto:your-email@example.com
```

Use the exact variable names expected by your backend configuration.

### 4. Start the Backend Server

```bash
npm run dev
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the client directory.

Configure your Firebase credentials using the environment variable names expected by your Firebase configuration.

Example:

```env
VITE_API_URL=http://localhost:5000/api

VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## 🔐 Authentication

SyllabusAI uses Firebase Authentication to provide secure user access.

Supported authentication methods:

- Email and Password Login
- Google Sign-In
- User Registration
- Password Reset via Email
- Protected Routes

## 🧠 How It Works

1. **Register or Login:** Users authenticate using Firebase.
2. **Upload Syllabus:** Upload a PDF, DOCX, or enter syllabus text manually.
3. **AI Analysis:** Gemini AI processes the syllabus and identifies learning topics.
4. **Generate Study Plan:** The system creates a personalized study schedule.
5. **Manage Learning:** Users access and manage their saved study plans.
6. **Stay Updated:** Reminders and notifications help users follow their schedules.
7. **Practice and Revise:** Use AI assistance and quizzes to strengthen understanding.

## 🌐 API Overview

The backend provides RESTful API endpoints for application functionality.

| Module        | Endpoint             |
| ------------- | -------------------- |
| Users         | `/api/users`         |
| Syllabi       | `/api/syllabi`       |
| Study Plans   | `/api/study-plans`   |
| Notifications | `/api/notifications` |

## 🚀 Deployment

The application can be deployed using:

- **Frontend:** Render
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Authentication:** Firebase Authentication

Configure production environment variables and authorized Firebase domains before deployment.

## 🔒 Security

- Environment variables for sensitive credentials.
- Firebase-based user authentication.
- Protected backend routes.
- Secure database connection.
- Do not expose API keys or private credentials in the repository.
- Keep `.env` files excluded through `.gitignore`.


## 🔮 Future Enhancements

- Advanced AI-based learning recommendations.
- Performance analytics and progress tracking.
- Personalized revision strategies.
- More interactive learning tools.
- Improved AI-generated assessments.

## 👨‍💻 Developer

**Alok Raj**

MCA Student | Full Stack Developer

Interests: JavaScript, React.js, Node.js, MongoDB, AI Integration.

## ⭐ Support

If you find SyllabusAI useful, consider giving this repository a ⭐ on GitHub.

---

**SyllabusAI – Study Smarter, Plan Better, Achieve More!** 🚀
