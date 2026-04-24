import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ArrowLeft, MapPin, Calendar, User, Star } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Complaint = Database['public']['Tables']['complaints']['Row'];
type ComplaintUpdate = Database['public']['Tables']['complaint_updates']['Row'];
type Rating = Database['public']['Tables']['ratings']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

interface ComplaintDetailProps {
  complaint: Complaint;
  onBack: () => void;
  onRatingSubmit?: () => void;
}

interface UpdateWithProfile extends ComplaintUpdate {
  profile?: Profile;
}

export function ComplaintDetail({ complaint, onBack, onRatingSubmit }: ComplaintDetailProps) {
  const { profile } = useAuth();
  const [updates, setUpdates] = useState<UpdateWithProfile[]>([]);
  const [rating, setRating] = useState<Rating | null>(null);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingFeedback, setRatingFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [assignedStaff, setAssignedStaff] = useState<Profile | null>(null);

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

    if (complaint.status === 'Resolved') {
      const { data: ratingData } = await supabase
        .from('ratings')
        .select('*')
        .eq('complaint_id', complaint.id)
        .maybeSingle();

      setRating(ratingData);
    }

    if (complaint.assigned_staff_id) {
      const { data: staffData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', complaint.assigned_staff_id)
        .maybeSingle();

      setAssignedStaff(staffData);
    }
  };

  const handleSubmitRating = async () => {
    if (!profile || ratingValue === 0) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('ratings').insert({
        complaint_id: complaint.id,
        student_id: profile.id,
        rating: ratingValue,
        feedback: ratingFeedback || null,
      });

      if (error) throw error;

      setShowRatingForm(false);
      loadComplaintDetails();
      if (onRatingSubmit) onRatingSubmit();
    } catch (error) {
      console.error('Error submitting rating:', error);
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
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Complaint Details</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">{complaint.title}</h2>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(complaint.status)}`}>
                    {complaint.status}
                  </span>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getPriorityColor(complaint.priority)}`}>
                    {complaint.priority}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Category</p>
                  <p className="text-gray-900">{complaint.category}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
                  <p className="text-gray-900 whitespace-pre-wrap">{complaint.description}</p>
                </div>

                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{complaint.location}</span>
                  {complaint.room_number && <span>• Room {complaint.room_number}</span>}
                </div>

                {complaint.image_url && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Attached Image</p>
                    <img
                      src={complaint.image_url}
                      alt="Complaint"
                      className="w-full max-w-md rounded-lg border border-gray-300"
                    />
                  </div>
                )}
              </div>
            </div>

            {complaint.status === 'Resolved' && !rating && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                {!showRatingForm ? (
                  <div className="text-center">
                    <Star className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Rate This Service</h3>
                    <p className="text-gray-600 mb-4">Help us improve by rating the resolution of your complaint</p>
                    <button
                      onClick={() => setShowRatingForm(true)}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Submit Rating
                    </button>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Rate Your Experience</h3>
                    <div className="flex justify-center gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRatingValue(star)}
                          className="transition hover:scale-110"
                        >
                          <Star
                            className={`w-10 h-10 ${
                              star <= ratingValue
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-gray-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={ratingFeedback}
                      onChange={(e) => setRatingFeedback(e.target.value)}
                      placeholder="Share your feedback (optional)"
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-4"
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowRatingForm(false)}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSubmitRating}
                        disabled={loading || ratingValue === 0}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? 'Submitting...' : 'Submit Rating'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {rating && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Rating</h3>
                <div className="flex items-center gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 ${
                        star <= rating.rating
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                  <span className="text-gray-900 font-medium ml-2">{rating.rating}/5</span>
                </div>
                {rating.feedback && (
                  <p className="text-gray-700 mt-2">{rating.feedback}</p>
                )}
              </div>
            )}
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
                      {new Date(complaint.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {assignedStaff && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-gray-600">Assigned To</p>
                      <p className="text-gray-900 font-medium">{assignedStaff.name}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Timeline</h3>
              <div className="space-y-4">
                {updates.length === 0 ? (
                  <p className="text-sm text-gray-500">No updates yet</p>
                ) : (
                  updates.map((update) => (
                    <div key={update.id} className="border-l-2 border-blue-600 pl-4">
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
