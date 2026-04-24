/*
  # Smart Campus Complaint Management System - Database Schema

  ## Overview
  Complete database schema for campus complaint management with three user roles:
  Student, Staff, and Admin.

  ## New Tables

  ### 1. `profiles`
  User profile information linked to Supabase auth
  - `id` (uuid, FK to auth.users) - Primary key
  - `email` (text) - User email
  - `role` (text) - User role: 'student', 'staff', or 'admin'
  - `name` (text) - Full name
  - `student_id` (text, nullable) - Student ID for students
  - `staff_id` (text, nullable) - Staff ID for staff members
  - `department_id` (uuid, nullable, FK) - Department for staff
  - `verified` (boolean) - Email/account verification status
  - `created_at` (timestamptz) - Account creation timestamp

  ### 2. `departments`
  Organization departments for staff assignment
  - `id` (uuid) - Primary key
  - `name` (text) - Department name
  - `description` (text) - Department description
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. `complaints`
  Campus and hostel complaints submitted by students
  - `id` (uuid) - Primary key
  - `student_id` (uuid, FK) - Student who submitted
  - `title` (text) - Complaint title
  - `category` (text) - Complaint category
  - `description` (text) - Detailed description
  - `location` (text) - Location of issue
  - `room_number` (text, nullable) - Optional room number
  - `image_url` (text, nullable) - Uploaded image URL
  - `status` (text) - Current status: 'Submitted', 'Assigned', 'In Progress', 'Resolved'
  - `priority` (text) - Priority level: 'High', 'Medium', 'Low'
  - `assigned_staff_id` (uuid, nullable, FK) - Assigned staff member
  - `created_at` (timestamptz) - Submission timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. `complaint_updates`
  History of status changes and comments
  - `id` (uuid) - Primary key
  - `complaint_id` (uuid, FK) - Related complaint
  - `status` (text) - New status
  - `comment` (text) - Update comment/notes
  - `updated_by` (uuid, FK) - User who made update
  - `created_at` (timestamptz) - Update timestamp

  ### 5. `ratings`
  Student ratings for resolved complaints
  - `id` (uuid) - Primary key
  - `complaint_id` (uuid, FK) - Related complaint
  - `student_id` (uuid, FK) - Student who rated
  - `rating` (integer) - Rating 1-5 stars
  - `feedback` (text, nullable) - Optional feedback text
  - `created_at` (timestamptz) - Rating timestamp

  ## Security
  - Enable RLS on all tables
  - Students can only view/edit their own complaints and ratings
  - Staff can view assigned complaints and update status
  - Admin has full access to all tables
*/

-- Create departments table
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('student', 'staff', 'admin')),
  name text NOT NULL,
  student_id text,
  staff_id text,
  department_id uuid REFERENCES departments(id) ON DELETE SET NULL,
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id),
  UNIQUE(staff_id)
);

-- Create complaints table
CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Electrical', 'Plumbing', 'Internet/WiFi', 'Furniture', 'Cleanliness', 'Hostel Facilities', 'Classroom Equipment', 'Security', 'IT Services', 'Other')),
  description text NOT NULL,
  location text NOT NULL,
  room_number text,
  image_url text,
  status text NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Assigned', 'In Progress', 'Resolved')),
  priority text DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
  assigned_staff_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create complaint_updates table
CREATE TABLE IF NOT EXISTS complaint_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  status text NOT NULL,
  comment text DEFAULT '',
  updated_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create ratings table
CREATE TABLE IF NOT EXISTS ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(complaint_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_complaints_student_id ON complaints(student_id);
CREATE INDEX IF NOT EXISTS idx_complaints_assigned_staff_id ON complaints(assigned_staff_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_category ON complaints(category);
CREATE INDEX IF NOT EXISTS idx_complaint_updates_complaint_id ON complaint_updates(complaint_id);
CREATE INDEX IF NOT EXISTS idx_ratings_complaint_id ON ratings(complaint_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Enable Row Level Security
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for departments
CREATE POLICY "Anyone can view departments"
  ON departments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can manage departments"
  ON departments FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "New users can insert their profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for complaints
CREATE POLICY "Students can view their own complaints"
  ON complaints FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('staff', 'admin')
    )
  );

CREATE POLICY "Staff can view assigned complaints"
  ON complaints FOR SELECT
  TO authenticated
  USING (
    assigned_staff_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Students can create complaints"
  ON complaints FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Staff can update assigned complaints"
  ON complaints FOR UPDATE
  TO authenticated
  USING (
    assigned_staff_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    assigned_staff_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can manage all complaints"
  ON complaints FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for complaint_updates
CREATE POLICY "Users can view updates for accessible complaints"
  ON complaint_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM complaints
      WHERE complaints.id = complaint_updates.complaint_id
      AND (
        complaints.student_id = auth.uid()
        OR complaints.assigned_staff_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.role = 'admin'
        )
      )
    )
  );

CREATE POLICY "Staff and admins can create updates"
  ON complaint_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    updated_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('staff', 'admin')
    )
  );

-- RLS Policies for ratings
CREATE POLICY "Students can view their own ratings"
  ON ratings FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('staff', 'admin')
    )
  );

CREATE POLICY "Students can create ratings for their complaints"
  ON ratings FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM complaints
      WHERE complaints.id = ratings.complaint_id
      AND complaints.student_id = auth.uid()
      AND complaints.status = 'Resolved'
    )
  );

-- Insert default departments
INSERT INTO departments (name, description) VALUES
  ('Electrical', 'Handles all electrical issues and maintenance'),
  ('Plumbing', 'Manages water supply and plumbing issues'),
  ('IT Services', 'Manages internet, WiFi, and computer systems'),
  ('Facilities', 'Handles furniture, cleanliness, and general facilities'),
  ('Security', 'Campus and hostel security management'),
  ('Hostel Management', 'Hostel-specific facilities and issues')
ON CONFLICT (name) DO NOTHING;
