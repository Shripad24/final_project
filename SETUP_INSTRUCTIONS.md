# Smart Campus Complaint Management System - Setup Instructions

## Prerequisites

Before running the application, you need to set up your Supabase project:

1. Create a Supabase account at https://supabase.com
2. Create a new project
3. Get your project URL and anon key from Project Settings > API

## Environment Configuration

Update the `.env` file with your Supabase credentials:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Database Setup

The database schema has already been created with the following tables:
- `profiles` - User information (students, staff, admin)
- `departments` - Staff departments
- `complaints` - Campus and hostel complaints
- `complaint_updates` - Complaint status history
- `ratings` - Student ratings for resolved complaints

## Storage Bucket Setup

You need to create a storage bucket for complaint images:

1. Go to your Supabase Dashboard
2. Navigate to Storage
3. Create a new bucket named `complaint-images`
4. Set the bucket to **Public** access
5. Add a policy to allow authenticated users to upload:
   - Policy name: "Allow authenticated users to upload images"
   - Target roles: authenticated
   - Policy definition: `(bucket_id = 'complaint-images')`
   - Allowed operation: INSERT

## Creating the First Admin Account

Since admin accounts are created manually, you need to add your first admin through the Supabase SQL Editor:

1. First, sign up as a student through the application to create an auth user
2. Go to Supabase Dashboard > Authentication > Users
3. Copy the user ID
4. Go to SQL Editor and run:

```sql
-- Update the user profile to admin role
UPDATE profiles
SET role = 'admin',
    student_id = NULL
WHERE id = 'YOUR_USER_ID_HERE';
```

Alternatively, create a completely new admin account:

```sql
-- Note: You'll need to create the auth user first through Supabase Auth
-- Then insert the profile with this user's ID

INSERT INTO profiles (id, email, role, name, verified)
VALUES (
  'auth_user_id_here',
  'admin@university.edu',
  'admin',
  'System Admin',
  true
);
```

## Running the Application

```bash
npm install
npm run dev
```

## User Workflows

### Student Workflow
1. Register with name, student ID, email, and password
2. Login to access the dashboard
3. Submit complaints with details and optional images
4. Track complaint status in real-time
5. Rate resolved complaints

### Staff Workflow
1. Admin creates staff account with verified status
2. Login with staff credentials
3. View assigned complaints
4. Update complaint status (Assigned → In Progress → Resolved)
5. Add resolution comments

### Admin Workflow
1. Login with admin credentials
2. View analytics dashboard
3. Manage complaints:
   - Assign staff to complaints
   - Set priority levels (High/Medium/Low)
   - View all complaints with filters
4. Manage staff:
   - Add new staff members
   - Verify/suspend staff accounts
   - Assign departments

## Features

### Student Features
- User registration with email verification
- Submit complaints with:
  - Title, category, description
  - Location and optional room number
  - Image upload
- Track complaint status (Submitted → Assigned → In Progress → Resolved)
- View complaint history
- Rate resolved complaints (1-5 stars with feedback)

### Staff Features
- View assigned complaints
- See complaint details (description, location, images)
- Update complaint status
- Add resolution comments
- View complaint history

### Admin Features
- Comprehensive analytics dashboard:
  - Total complaints, submitted, in progress, resolved
  - Staff count and average rating
  - Top categories and locations
- Complaint management:
  - View and filter all complaints
  - Assign staff to complaints
  - Set priority levels
- Staff management:
  - Add new staff members
  - Verify staff accounts
  - Manage departments

## Complaint Categories

- Electrical
- Plumbing
- Internet/WiFi
- Furniture
- Cleanliness
- Hostel Facilities
- Classroom Equipment
- Security
- IT Services
- Other

## Default Departments

The system comes with pre-configured departments:
- Electrical
- Plumbing
- IT Services
- Facilities
- Security
- Hostel Management

## Security

- Row Level Security (RLS) is enabled on all tables
- Students can only view and edit their own complaints
- Staff can only view assigned complaints
- Admin has full access to all data
- All image uploads are scoped to the user
- Authentication required for all operations
