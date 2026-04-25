# 🎓 Smart Campus Complaint Management System

> A comprehensive web application for managing campus and hostel complaints efficiently with role-based access control.

**Author:** [Your Name]  
**Status:** ✅ Active Development

---

## 📋 Overview

This is a full-stack complaint management system designed for educational institutions. It allows students to submit complaints about campus issues, enables staff to manage and respond to complaints, and provides administrators with comprehensive oversight of the entire system.

### Key Features

- **Student Portal** - Submit complaints, track status, rate resolutions
- **Staff Dashboard** - Manage complaints, provide updates, coordinate responses
- **Admin Panel** - User management, staff assignment, system oversight
- **Real-time Updates** - Live complaint status tracking and notifications
- **Role-Based Access** - Three-tier user system (Student, Staff, Admin)
- **Secure Authentication** - Built with Supabase Auth
- **Responsive Design** - Mobile-friendly interface with Tailwind CSS

---

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS, PostCSS
- **Database:** Supabase (PostgreSQL)
- **Icons:** Lucide React
- **Linting:** ESLint
- **Build Tool:** Vite

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/campus-complaint-system.git
   cd campus-complaint-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`

---

## 📁 Project Structure

```
src/
├── components/          # Reusable React components
├── contexts/           # React context for global state (Auth)
├── pages/              # Page components for different routes
├── lib/                # Utility functions and Supabase client
└── main.tsx            # Application entry point

supabase/
└── migrations/         # Database schema migrations

public/
└── assets/             # Static assets and images
```

---

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint to check code quality |
| `npm run typecheck` | Check TypeScript types |

---

## 🎯 User Roles

### 👨‍🎓 Student
- Register and login
- Submit new complaints
- View complaint status
- Rate and provide feedback on resolved complaints

### 👨‍💼 Staff
- View assigned complaints
- Update complaint status
- Provide responses to students
- Manage complaint resolution

### 🔐 Admin
- User management (create/delete accounts)
- Staff assignment to departments
- System oversight
- Complaint analytics and reports

---

## 🔐 Authentication & Security

- Supabase Auth for secure user authentication
- Role-Based Access Control (RBAC) with RLS policies
- Protected routes to ensure users only access authorized pages
- Password-protected admin and staff login

---

## 📊 Database Schema

**Key Tables:**
- `profiles` - User information and roles
- `departments` - Staff departments
- `complaints` - Complaint records with details
- `complaint_updates` - Status history and staff responses
- `ratings` - Student feedback on resolutions

---

## 🚦 Environment Setup

### Supabase Configuration

1. Create a Supabase project
2. Run the migration in `supabase/migrations/` to create tables
3. Set up storage bucket for complaint images
4. Configure RLS policies for data security
5. Add your Supabase URL and API key to `.env`

### First Admin Setup

Use the provided `seed-admin.js` script to create initial admin accounts, or manually insert records through Supabase dashboard.

---

## 📝 Contributing

This is a personal project. Feel free to fork and adapt it for your institution's needs!

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🤝 Support

For issues, questions, or suggestions, please open an issue or contact the project maintainer.

---

**Made with ❤️ for campus improvement**


