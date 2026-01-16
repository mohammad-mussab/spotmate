-- PlayNearby Database Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- Stores user profile information
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  photo_url TEXT,
  city TEXT NOT NULL,
  area TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 13 AND age <= 100),
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- USER ACTIVITIES TABLE
-- Stores activities each user is interested in
-- ============================================
CREATE TABLE user_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity TEXT NOT NULL CHECK (activity IN (
    'tennis', 'badminton', 'cricket', 'football', 'gym',
    'running', 'swimming', 'snooker', 'table_tennis', 'cycling', 'other'
  )),
  skill_level TEXT NOT NULL CHECK (skill_level IN ('beginner', 'intermediate', 'advanced')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, activity)
);

-- ============================================
-- ACTIVITY REQUESTS TABLE
-- Stores requests posted by users looking for partners
-- ============================================
CREATE TABLE activity_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity TEXT NOT NULL CHECK (activity IN (
    'tennis', 'badminton', 'cricket', 'football', 'gym',
    'running', 'swimming', 'snooker', 'table_tennis', 'cycling', 'other'
  )),
  preferred_skill_level TEXT NOT NULL CHECK (preferred_skill_level IN ('beginner', 'intermediate', 'advanced', 'any')),
  gender_preference TEXT NOT NULL CHECK (gender_preference IN ('male', 'female', 'other', 'any')),
  when_text TEXT NOT NULL,
  when_date DATE,
  where_text TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'matched', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- REQUEST RESPONSES TABLE
-- Stores "I'm In" responses to activity requests
-- ============================================
CREATE TABLE request_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID NOT NULL REFERENCES activity_requests(id) ON DELETE CASCADE,
  responder_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(request_id, responder_id)
);

-- ============================================
-- CONVERSATIONS TABLE
-- Stores chat conversations between matched users
-- ============================================
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES activity_requests(id) ON DELETE SET NULL,
  user1_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user2_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user1_id, user2_id, request_id)
);

-- ============================================
-- MESSAGES TABLE
-- Stores chat messages
-- ============================================
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- PROFILES: Users can read all profiles, update only their own
CREATE POLICY "Profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- USER ACTIVITIES: Users can read all, modify only their own
CREATE POLICY "User activities are viewable by everyone" ON user_activities
  FOR SELECT USING (true);

CREATE POLICY "Users can manage own activities" ON user_activities
  FOR ALL USING (auth.uid() = user_id);

-- ACTIVITY REQUESTS: All authenticated users can read, owners can modify
CREATE POLICY "Requests are viewable by authenticated users" ON activity_requests
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can create requests" ON activity_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own requests" ON activity_requests
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own requests" ON activity_requests
  FOR DELETE USING (auth.uid() = user_id);

-- REQUEST RESPONSES: Viewable by request owner and responder
CREATE POLICY "Responses viewable by involved users" ON request_responses
  FOR SELECT USING (
    auth.uid() = responder_id OR
    auth.uid() IN (SELECT user_id FROM activity_requests WHERE id = request_id)
  );

CREATE POLICY "Users can create responses" ON request_responses
  FOR INSERT WITH CHECK (auth.uid() = responder_id);

CREATE POLICY "Request owners can update response status" ON request_responses
  FOR UPDATE USING (
    auth.uid() IN (SELECT user_id FROM activity_requests WHERE id = request_id)
  );

-- CONVERSATIONS: Only participants can see
CREATE POLICY "Conversations viewable by participants" ON conversations
  FOR SELECT USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Authenticated users can create conversations" ON conversations
  FOR INSERT WITH CHECK (auth.uid() = user1_id OR auth.uid() = user2_id);

-- MESSAGES: Only conversation participants can see/send
CREATE POLICY "Messages viewable by conversation participants" ON messages
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user1_id FROM conversations WHERE id = conversation_id
      UNION
      SELECT user2_id FROM conversations WHERE id = conversation_id
    )
  );

CREATE POLICY "Users can send messages in their conversations" ON messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    auth.uid() IN (
      SELECT user1_id FROM conversations WHERE id = conversation_id
      UNION
      SELECT user2_id FROM conversations WHERE id = conversation_id
    )
  );

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_activity_requests_user_id ON activity_requests(user_id);
CREATE INDEX idx_activity_requests_status ON activity_requests(status);
CREATE INDEX idx_activity_requests_activity ON activity_requests(activity);
CREATE INDEX idx_activity_requests_created_at ON activity_requests(created_at DESC);
CREATE INDEX idx_request_responses_request_id ON request_responses(request_id);
CREATE INDEX idx_request_responses_responder_id ON request_responses(responder_id);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER activity_requests_updated_at
  BEFORE UPDATE ON activity_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to update conversation last_message_at
CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations
  SET last_message_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER messages_update_conversation
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_conversation_last_message();

-- ============================================
-- STORAGE BUCKET FOR PROFILE PHOTOS
-- ============================================
-- Run this separately in Supabase Dashboard > Storage > Create Bucket
-- Bucket name: avatars
-- Public: true
