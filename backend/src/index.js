import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

// CORS configuration to allow cross-origin requests from the Vercel frontend
app.use('/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['Content-Length'],
  maxAge: 600,
  credentials: true,
}))

// 0. GET / - Status message to verify API is active
app.get('/', (c) => {
  return c.text("Aura Student Portal API is active. Use /api/students to query the directory.");
});

// 1. GET /api/students - Returns approved students for the public listing
app.get('/api/students', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT id, name, email, mobile, status, created_at FROM students WHERE status = 'approved' ORDER BY created_at DESC"
    ).all();
    return c.json(results);
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

// 2. POST /api/students/register - Registers a student with unique email and mobile
app.post('/api/students/register', async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, mobile } = body;

    // Simple validations
    if (!name || !email || !mobile) {
      return c.json({ error: "Name, email, and mobile number are required." }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: "Invalid email format." }, 400);
    }

    // Validate mobile format (basic check)
    const mobileRegex = /^[+]?[0-9\s-]{7,15}$/;
    if (!mobileRegex.test(mobile)) {
      return c.json({ error: "Invalid mobile number format." }, 400);
    }

    // Check if email already exists in D1 database
    const existingEmail = await c.env.DB.prepare(
      "SELECT id FROM students WHERE email = ?"
    ).bind(email.trim()).first();

    if (existingEmail) {
      return c.json({ error: "Email is already registered." }, 400);
    }

    // Check if mobile number already exists in D1 database
    const existingMobile = await c.env.DB.prepare(
      "SELECT id FROM students WHERE mobile = ?"
    ).bind(mobile.trim()).first();

    if (existingMobile) {
      return c.json({ error: "Mobile number is already registered." }, 400);
    }

    // Insert new pending student
    await c.env.DB.prepare(
      "INSERT INTO students (name, email, mobile, status) VALUES (?, ?, ?, 'pending')"
    ).bind(name.trim(), email.trim(), mobile.trim()).run();

    return c.json({ success: true, message: "Registration successful. Pending admin approval." }, 201);
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

// Simple Admin Authorization Middleware
const adminAuth = async (c, next) => {
  const authHeader = c.req.header('Authorization');
  const secret = c.env.ADMIN_SECRET || 'admin-secret-password-123';
  if (!authHeader || authHeader !== `Bearer ${secret}`) {
    return c.json({ error: "Unauthorized access." }, 401);
  }
  await next();
};

// 3. GET /api/admin/students - Returns all registered students for the admin dashboard
app.get('/api/admin/students', adminAuth, async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT id, name, email, mobile, status, created_at FROM students ORDER BY created_at DESC"
    ).all();
    return c.json(results);
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

// 4. POST /api/admin/students/:id/approve - Approves a student registration
app.post('/api/admin/students/:id/approve', adminAuth, async (c) => {
  try {
    const id = c.req.param('id');
    
    // Check if student exists
    const student = await c.env.DB.prepare(
      "SELECT id FROM students WHERE id = ?"
    ).bind(id).first();

    if (!student) {
      return c.json({ error: "Student not found." }, 404);
    }

    // Update status to 'approved'
    await c.env.DB.prepare(
      "UPDATE students SET status = 'approved' WHERE id = ?"
    ).bind(id).run();

    return c.json({ success: true, message: "Student approved successfully." });
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

export default app
