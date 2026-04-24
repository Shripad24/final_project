import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ArrowLeft, MapPin, Calendar, User } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Complaint = Database['public']['Tables']['complaints']['Row'];
type ComplaintUpdate = Database['public']['Tables']['complaint_updates']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];
type ComplaintStatus = Database['public']['Tables']['complaints']['Row']['status'];

interface StaffComplaintManageProps {
  complaint: Complaint;
  onBack: () => void;
  onUpdate?: () => void;
}

interface UpdateWithProfile extends ComplaintUpdate {
  profile?: Profile;
}

export function StaffComplaintManage({ complaint, onBack, onUpdate }: StaffComplaintManageProps) {
  const { profile } = useAuth();
  const [currentComplaint, setCurrentComplaint] = useState(complaint);
  const [updates, setUpdates] = useState<UpdateWithProfile[]>([]);
  const [student, setStudent] = useState<Profile | null>(null);
  const [newStatus, setNewStatus] = useState<ComplaintStatus>(complaint.status);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComplaintDetails();
  }, [complaint.id]);

  const loadComplaintDetails = async () => {
    const { data: updatesData } = await supabase
      .from('complaint_updates')
      .select('*')
      .eq('complaint_id', complaint.id)
      .order('created_at', { ascending: false });

    if (updatesData) {
      const updatesWithProfiles = await Promise.all(
        updatesData.map(async (update) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', update.updated_by)
            .maybeSingle();

          return { ...update, profile: profileData || undefined };
        })
      );
      setUpdates(updatesWithProfiles);
    }

    const { data: studentData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', complaint.student_id)
      .maybeSingle();

    setStudent(studentData);

    const { data: complaintData } = await supabase
      .from('complaints')
      .select('*')
      .eq('id', complaint.id)
      .single();

    if (complaintData) {
      setCurrentComplaint(complaintData);
      setNewStatus(complaintData.status);
    }
  };

  const handleStatusUpdate = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      const { error: updateError } = await supabase
        .from('complaints')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', complaint.id);

      if (updateError) throw updateError;

      const { error: historyError } = await supabase
        .from('complaint_updates')
        .insert({
          complaint_id: complaint.id,
          status: newStatus,
          comment: comment,
          updated_by: profile.id,
        });

      if (historyError) throw historyError;

      setComment('');
      loadComplaintDetails();
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating complaint:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Submitted':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Assigned':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'In Progress':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Manage Complaint</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">{currentComplaint.title}</h2>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(currentComplaint.status)}`}>
                    {currentComplaint.status}
                  </span>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getPriorityColor(currentComplaint.priority)}`}>
                    {currentComplaint.priority}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Category</p>
                  <p className="text-gray-900">{currentComplaint.category}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
                  <p className="text-gray-900 whitespace-pre-wrap">{currentComplaint.description}</p>
                </div>

                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{currentComplaint.location}</span>
                  {currentComplaint.room_number && <span>• Room {currentComplaint.room_number}</span>}
                </div>

                {currentComplaint.image_url && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Attached Image</p>
                    <img
                      src={currentComplaint.image_url}
                      alt="Complaint"
                      className="w-full max-w-md rounded-lg border border-gray-300"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                  >
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comment
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition resize-none"
                    placeholder="Add a comment about the status update..."
                  />
                </div>

                <button
                  onClick={handleStatusUpdate}
                  disabled={loading || newStatus === currentComplaint.status}
                  className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-gray-600">Submitted</p>
                    <p className="text-gray-900 font-medium">
                      {new Date(currentComplaint.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {student && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-gray-600">Student</p>
                      <p className="text-gray-900 font-medium">{student.name}</p>
                      <p className="text-gray-600 text-xs">{student.student_id}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Status History</h3>
              <div className="space-y-4">
                {updates.length === 0 ? (
                  <p className="text-sm text-gray-500">No updates yet</p>
                ) : (
                  updates.map((update) => (
                    <div key={update.id} className="border-l-2 border-green-600 pl-4">
                      <p className="text-sm font-medium text-gray-900">{update.status}</p>
                      {update.comment && (
                        <p className="text-sm text-gray-600 mt-1">{update.comment}</p>
                      )}
                      {update.profile && (
                        <p className="text-xs text-gray-500 mt-1">by {update.profile.name}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(update.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
