// Activity types available in the app
export type Activity =
  | 'tennis'
  | 'badminton'
  | 'cricket'
  | 'football'
  | 'gym'
  | 'running'
  | 'swimming'
  | 'snooker'
  | 'table_tennis'
  | 'cycling'
  | 'other';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type Gender = 'male' | 'female' | 'other';

export type RequestStatus = 'open' | 'matched' | 'completed' | 'cancelled';

// User profile
export interface Profile {
  id: string;
  name: string;
  photo_url: string | null;
  city: string;
  area: string;
  age: number;
  gender: Gender;
  created_at: string;
  updated_at: string;
}

// User's selected activities with skill levels
export interface UserActivity {
  id: string;
  user_id: string;
  activity: Activity;
  skill_level: SkillLevel;
}

// Activity request posted by a user
export interface ActivityRequest {
  id: string;
  user_id: string;
  activity: Activity;
  preferred_skill_level: SkillLevel | 'any';
  gender_preference: Gender | 'any';
  when_text: string; // "Tomorrow evening", "Saturday 5pm", etc.
  when_date: string | null; // Optional specific date
  where_text: string; // "DHA Phase 5" or "Any nearby court"
  message: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  // Joined fields (from profile)
  profile?: Profile;
  distance?: number; // Calculated distance in km
}

// Response to an activity request
export interface RequestResponse {
  id: string;
  request_id: string;
  responder_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  // Joined fields
  responder_profile?: Profile;
}

// Chat conversation between two users
export interface Conversation {
  id: string;
  request_id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
  last_message_at: string;
  // Joined fields
  other_user?: Profile;
  request?: ActivityRequest;
  last_message?: Message;
}

// Chat message
export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
}

// Activity display info
export const ACTIVITIES: { value: Activity; label: string; emoji: string }[] = [
  { value: 'tennis', label: 'Tennis', emoji: '🎾' },
  { value: 'badminton', label: 'Badminton', emoji: '🏸' },
  { value: 'cricket', label: 'Cricket', emoji: '🏏' },
  { value: 'football', label: 'Football', emoji: '⚽' },
  { value: 'gym', label: 'Gym', emoji: '🏋️' },
  { value: 'running', label: 'Running/Jogging', emoji: '🏃' },
  { value: 'swimming', label: 'Swimming', emoji: '🏊' },
  { value: 'snooker', label: 'Snooker', emoji: '🎱' },
  { value: 'table_tennis', label: 'Table Tennis', emoji: '🏓' },
  { value: 'cycling', label: 'Cycling', emoji: '🚴' },
  { value: 'other', label: 'Other', emoji: '🎯' },
];

// Pakistani cities for dropdown
export const CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
];
