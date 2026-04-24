import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { RoleSelection } from './pages/RoleSelection';
import { StudentLogin } from './pages/StudentLogin';
import { StudentRegister } from './pages/StudentRegister';
import { StaffLogin } from './pages/StaffLogin';
import { AdminLogin } from './pages/AdminLogin';
import { StudentDashboard } from './pages/StudentDashboard';
import { StaffDashboard } from './pages/StaffDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SubmitComplaint } from './pages/SubmitComplaint';
import { ComplaintDetail } from './pages/ComplaintDetail';
import { StaffComplaintManage } from './pages/StaffComplaintManage';
import { AdminStaffManage } from './pages/AdminStaffManage';
import { AdminComplaintsManage } from './pages/AdminComplaintsManage';
import type { Database } from './lib/database.types';

type Complaint = Database['public']['Tables']['complaints']['Row'];

type Page =
  | 'role-selection'
  | 'student-login'
  | 'student-register'
  | 'staff-login'
  | 'admin-login'
  | 'student-dashboard'
  | 'staff-dashboard'
  | 'admin-dashboard'
  | 'submit-complaint'
  | 'view-complaint'
  | 'staff-manage-complaint'
  | 'admin-manage-staff'
  | 'admin-manage-complaints';

function AppContent() {
  const { profile, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('role-selection');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (profile) {
    if (profile.role === 'student') {
      if (currentPage === 'submit-complaint') {
        return (
          <SubmitComplaint
            onBack={() => setCurrentPage('student-dashboard')}
            onSuccess={() => setCurrentPage('student-dashboard')}
          />
        );
      }

      if (currentPage === 'view-complaint' && selectedComplaint) {
        return (
          <ComplaintDetail
            complaint={selectedComplaint}
            onBack={() => setCurrentPage('student-dashboard')}
            onRatingSubmit={() => setCurrentPage('student-dashboard')}
          />
        );
      }

      return (
        <StudentDashboard
          onNewComplaint={() => setCurrentPage('submit-complaint')}
          onViewComplaint={(complaint) => {
            setSelectedComplaint(complaint);
            setCurrentPage('view-complaint');
          }}
        />
      );
    }

    if (profile.role === 'staff') {
      if (currentPage === 'staff-manage-complaint' && selectedComplaint) {
        return (
          <StaffComplaintManage
            complaint={selectedComplaint}
            onBack={() => setCurrentPage('staff-dashboard')}
            onUpdate={() => {
              setCurrentPage('staff-dashboard');
            }}
          />
        );
      }

      return (
        <StaffDashboard
          onViewComplaint={(complaint) => {
            setSelectedComplaint(complaint);
            setCurrentPage('staff-manage-complaint');
          }}
        />
      );
    }

    if (profile.role === 'admin') {
      if (currentPage === 'admin-manage-staff') {
        return (
          <AdminStaffManage
            onBack={() => setCurrentPage('admin-dashboard')}
          />
        );
      }

      if (currentPage === 'admin-manage-complaints') {
        return (
          <AdminComplaintsManage
            onBack={() => setCurrentPage('admin-dashboard')}
          />
        );
      }

      return (
        <AdminDashboard
          onViewComplaints={() => setCurrentPage('admin-manage-complaints')}
          onManageStaff={() => setCurrentPage('admin-manage-staff')}
        />
      );
    }
  }

  switch (currentPage) {
    case 'student-login':
      return (
        <StudentLogin
          onRegisterClick={() => setCurrentPage('student-register')}
          onLoginSuccess={() => setCurrentPage('student-dashboard')}
        />
      );

    case 'student-register':
      return (
        <StudentRegister
          onLoginClick={() => setCurrentPage('student-login')}
          onRegisterSuccess={() => setCurrentPage('student-dashboard')}
        />
      );

    case 'staff-login':
      return (
        <StaffLogin
          onLoginSuccess={() => setCurrentPage('staff-dashboard')}
        />
      );

    case 'admin-login':
      return (
        <AdminLogin
          onLoginSuccess={() => setCurrentPage('admin-dashboard')}
        />
      );

    default:
      return (
        <RoleSelection
          onSelectStudent={() => setCurrentPage('student-login')}
          onSelectStaff={() => setCurrentPage('staff-login')}
          onSelectAdmin={() => setCurrentPage('admin-login')}
        />
      );
  }
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
