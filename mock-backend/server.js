const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 8000;
const SECRET_KEY = "shesecure_jwt_super_secret_key";

app.use(cors());
app.use(express.json());

// Simulated Database
const users = [];
const contacts = [
  { id: 1, user_id: 1, name: "Dad", phone: "+1234567890", relation_type: "Father" },
  { id: 2, user_id: 1, name: "Mom", phone: "+1987654321", relation_type: "Mother" }
];
const alerts = [];

// Middleware to simulate realistic performance delays (50ms - 150ms)
app.use((req, res, next) => {
  const delay = Math.floor(Math.random() * 100) + 50; 
  setTimeout(next, delay);
});

// Authentication Routes
app.post('/auth/signup', (req, res) => {
  const { full_name, email, password, phone } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ detail: "Full name, email, and password are required" });
  }

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ detail: "User already exists with this email" });
  }

  const newUser = {
    id: users.length + 1,
    full_name,
    email,
    password, // in real apps, hash this!
    phone: phone || ""
  };
  users.push(newUser);

  const token = jwt.sign({ userId: newUser.id, email: newUser.email }, SECRET_KEY, { expiresIn: '1h' });
  res.status(201).json({
    token,
    user: { id: newUser.id, full_name: newUser.full_name, email: newUser.email }
  });
});

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ detail: "Email and password are required" });
  }

  // Pre-seed default user if database empty for testing ease
  if (users.length === 0) {
    users.push({
      id: 1,
      full_name: "Test User",
      email: "testuser@shesecure.org",
      password: "securePassword123",
      phone: "+919999999999"
    });
  }

  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ detail: "Invalid email or password" });
  }

  const token = jwt.sign({ userId: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
  res.status(200).json({
    token,
    user: { id: user.id, full_name: user.full_name, email: user.email }
  });
});

// Contacts Routes
app.get('/contacts/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userContacts = contacts.filter(c => c.user_id === userId);
  res.status(200).json(userContacts);
});

app.post('/contacts/add', (req, res) => {
  const { user_id, name, phone, relation_type } = req.body;
  if (!user_id || !name || !phone || !relation_type) {
    return res.status(400).json({ detail: "Missing contact fields" });
  }

  const newContact = {
    id: contacts.length + 1,
    user_id: parseInt(user_id),
    name,
    phone,
    relation_type
  };
  contacts.push(newContact);
  res.status(200).json({ message: "Contact added successfully", contact: newContact });
});

// Alerts Routes
app.post('/alerts/trigger', (req, res) => {
  const { user_id, alert_type } = req.body;
  if (!user_id) {
    return res.status(400).json({ detail: "user_id is required" });
  }

  const alert = {
    id: alerts.length + 1,
    user_id: parseInt(user_id),
    alert_type: alert_type || "manual",
    timestamp: new Date().toISOString()
  };
  alerts.push(alert);

  res.status(200).json({
    message: "Emergency alert triggered successfully. Contacts notified.",
    alert
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Start the server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`SheSecure Mock Backend server running on port ${PORT}`);
  });
}

module.exports = app; // export for supertest execution
