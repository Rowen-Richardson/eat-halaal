import { createClient } from '@supabase/supabase-js';

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
} = process.env;

for (const [name, value] of Object.entries({
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
})) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let userId;
const { data: listed, error: listError } = await supabase.auth.admin.listUsers({
  page: 1,
  perPage: 1000,
});
if (listError) throw listError;

const existing = listed.users.find((user) => user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase());
if (existing) {
  const { error } = await supabase.auth.admin.updateUserById(existing.id, {
    password: ADMIN_PASSWORD,
    email_confirm: true,
  });
  if (error) throw error;
  userId = existing.id;
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
  });
  if (error) throw error;
  userId = data.user.id;
}

const { error: roleError } = await supabase
  .from('user_roles')
  .upsert({ user_id: userId, role: 'admin'}, { onConflict: 'user_id,role' });
if (roleError) throw roleError;

console.log(`Admin seeded for ${ADMIN_EMAIL}`);
