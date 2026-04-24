import { GraduationCap, Wrench, Shield } from 'lucide-react';

interface RoleSelectionProps {
  onSelectStudent: () => void;
  onSelectStaff: () => void;
  onSelectAdmin: () => void;
}

export function RoleSelection({ onSelectStudent, onSelectStaff, onSelectAdmin }: RoleSelectionProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Smart Campus Complaint Management System
          </h1>
          <p className="text-lg text-gray-600">
            Streamline campus issue reporting and resolution
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={onSelectStudent}
            className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition border-2 border-transparent hover:border-blue-600 text-left group"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-6 group-hover:scale-110 transition">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Student Portal</h2>
            <p className="text-gray-600 mb-4">
              Submit and track your campus and hostel complaints
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Submit new complaints</li>
              <li>• Track complaint status</li>
              <li>• Rate resolved issues</li>
              <li>• View complaint history</li>
            </ul>
            <div className="mt-6 text-blue-600 font-medium group-hover:underline">
              Continue as Student →
            </div>
          </button>

          <button
            onClick={onSelectStaff}
            className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition border-2 border-transparent hover:border-green-600 text-left group"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full mb-6 group-hover:scale-110 transition">
              <Wrench className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Staff Portal</h2>
            <p className="text-gray-600 mb-4">
              Manage and resolve assigned complaints
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• View assigned complaints</li>
              <li>• Update complaint status</li>
              <li>• Add resolution comments</li>
              <li>• Track progress</li>
            </ul>
            <div className="mt-6 text-green-600 font-medium group-hover:underline">
              Continue as Staff →
            </div>
          </button>
        </div>

        <div className="text-center mt-12">
          <button
            onClick={onSelectAdmin}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition font-medium"
          >
            <Shield className="w-5 h-5" />
            Admin Portal (Authorized Access Only)
          </button>
        </div>

        <div className="text-center mt-8 text-sm text-gray-600">
          <p>Efficient complaint management for a better campus experience</p>
        </div>
      </div>
    </div>
  );
}
