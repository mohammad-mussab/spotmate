# Supabase Patterns Reference

Guide for using Supabase with React Native.

---

## Client Setup

```typescript
// lib/supabase.ts
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
```

---

## Authentication

```typescript
// Sign up
const { data, error } = await supabase.auth.signUp({ email, password });

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({ email, password });

// Sign out
await supabase.auth.signOut();

// Get session
const { data: { session } } = await supabase.auth.getSession();

// Listen to auth changes
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      setSession(session);
    }
  );
  return () => subscription.unsubscribe();
}, []);
```

---

## Database Queries

### Select (Read)

```typescript
// Get all
const { data, error } = await supabase.from('profiles').select('*');

// Get one
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId)
  .single();

// With filters
const { data, error } = await supabase
  .from('activity_requests')
  .select('*')
  .eq('city', 'Lahore')
  .eq('status', 'open')
  .order('created_at', { ascending: false })
  .limit(10);

// With relations
const { data, error } = await supabase
  .from('activity_requests')
  .select('*, profile:profiles(id, name, photo_url)');
```

### Insert / Update / Delete

```typescript
// Insert
const { data, error } = await supabase
  .from('profiles')
  .insert({ id: user.id, name: 'Ali', city: 'Lahore' })
  .select()
  .single();

// Update
const { data, error } = await supabase
  .from('profiles')
  .update({ name: 'Ahmed' })
  .eq('id', userId);

// Upsert
const { data, error } = await supabase
  .from('profiles')
  .upsert({ id: userId, name: 'Ali' });

// Delete
const { error } = await supabase
  .from('profiles')
  .delete()
  .eq('id', userId);
```

---

## Real-time Subscriptions

### ⚠️ CRITICAL: Always cleanup!

```typescript
useEffect(() => {
  const channel = supabase
    .channel('messages')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        if (payload.eventType === 'INSERT') {
          setMessages(prev => [...prev, payload.new]);
        }
      }
    )
    .subscribe();

  // CLEANUP IS REQUIRED!
  return () => {
    supabase.removeChannel(channel);
  };
}, [conversationId]);
```

---

## Storage (File Uploads)

### Image Upload Pattern (React Native)

```typescript
// Use arrayBuffer, NOT blob!
const uploadImage = async (uri: string, userId: string) => {
  const response = await fetch(uri);
  const arrayBuffer = await response.arrayBuffer();
  
  const fileName = `${userId}-${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from('avatars')
    .upload(fileName, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
  return data.publicUrl;
};
```

### Display with Cache Busting

```typescript
<Image
  source={{ uri: `${photoUrl}?t=${Date.now()}`, cache: 'reload' }}
  style={{ width: 100, height: 100 }}
/>
```

---

## Error Handling

```typescript
// ALWAYS handle errors
const { data, error } = await supabase.from('profiles').select('*');

if (error) {
  console.error('Error:', error.message);
  Alert.alert('Error', 'Failed to load');
  return;
}

if (!data || data.length === 0) {
  // Handle empty
  return;
}
```

### Common Error Codes

| Code | Meaning |
|------|---------|
| PGRST116 | No rows found |
| 42501 | RLS policy blocked |
| 23505 | Duplicate key |
