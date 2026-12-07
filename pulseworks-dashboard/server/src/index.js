import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pathToFileURL } from 'node:url';
import { Activity, Task, User } from './models.js';

const app = express();
const port = process.env.PORT || 5000;
const jwtSecret = process.env.JWT_SECRET;
export { app };

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

function createToken(user) {
  return jwt.sign({ id: user._id.toString() }, jwtSecret, { expiresIn: '7d' });
}

function requireAuth(req, res, next) {
  const token = req.header('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
  try {
    req.userId = jwt.verify(token, jwtSecret).id;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session expired. Please log in again.' });
  }
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

async function addActivity(owner, task, kind) {
  const verbs = { created: 'created', updated: 'updated', completed: 'completed' };
  await Activity.create({
    owner,
    taskTitle: task.title,
    kind,
    message: `${verbs[kind]} “${task.title}”`,
  });
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: 'Name must be between 2 and 60 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }
    if (await User.exists({ email })) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }
    const user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
    });
    return res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('name email');
    if (!user) return res.status(401).json({ message: 'Account not found. Please log in again.' });
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

app.get('/api/tasks', requireAuth, async (req, res, next) => {
  try {
    const tasks = await Task.find({ owner: req.userId }).sort({ createdAt: -1 }).lean();
    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
});

app.get('/api/analytics', requireAuth, async (req, res, next) => {
  try {
    const [total, todo, doing, done] = await Promise.all([
      Task.countDocuments({ owner: req.userId }),
      Task.countDocuments({ owner: req.userId, status: 'To do' }),
      Task.countDocuments({ owner: req.userId, status: 'Doing' }),
      Task.countDocuments({ owner: req.userId, status: 'Done' }),
    ]);
    return res.json({
      analytics: {
        total,
        todo,
        doing,
        done,
        completionRate: total ? Math.round((done / total) * 100) : 0,
      },
    });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/tasks', requireAuth, async (req, res, next) => {
  try {
    const task = await Task.create({ ...req.body, owner: req.userId });
    await addActivity(req.userId, task, 'created');
    return res.status(201).json({ task });
  } catch (error) {
    return next(error);
  }
});

app.patch('/api/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    const allowed = ['title', 'description', 'status', 'priority', 'dueDate', 'attachments'];
    for (const key of allowed) {
      if (Object.hasOwn(req.body, key)) task[key] = req.body[key];
    }
    await task.save();
    await addActivity(req.userId, task, task.status === 'Done' ? 'completed' : 'updated');
    return res.json({ task });
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    return res.json({ message: 'Task deleted.' });
  } catch (error) {
    return next(error);
  }
});

app.get('/api/activity', requireAuth, async (req, res, next) => {
  try {
    const activities = await Activity.find({ owner: req.userId }).sort({ createdAt: -1 }).limit(8).lean();
    return res.json({ activities });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/tasks/demo-seed', requireAuth, async (req, res, next) => {
  try {
    const count = await Task.countDocuments({ owner: req.userId });
    if (count > 0) return res.status(409).json({ message: 'Sample tasks can only be added to an empty workspace.' });
    const samples = [
      ['Prepare Q4 product report', 'Collect the latest product metrics and prepare a concise report for the team.', 'Doing', 'High', 1],
      ['Review onboarding flow', 'Check the first-run experience and note friction points.', 'To do', 'Medium', 2],
      ['Plan team retrospective', 'Gather talking points for Friday’s retrospective.', 'To do', 'Low', 4],
      ['Update project roadmap', 'Align next month’s roadmap with the new priorities.', 'Doing', 'Medium', 3],
      ['Share design feedback', 'Review the updated dashboard concepts with design.', 'Done', 'Low', -1],
      ['Organize research notes', 'Group user interview notes by recurring themes.', 'To do', 'High', 5],
    ];
    const tasks = await Task.insertMany(samples.map(([title, description, status, priority, offset]) => ({
      title,
      description,
      status,
      priority,
      owner: req.userId,
      dueDate: new Date(Date.now() + offset * 86400000),
    })));
    await Activity.insertMany(tasks.map((task) => ({
      owner: req.userId,
      taskTitle: task.title,
      kind: 'created',
      message: `added sample task “${task.title}”`,
    })));
    return res.status(201).json({ tasks });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((item) => item.message).join(' ');
    return res.status(400).json({ message });
  }
  if (error.code === 11000) return res.status(409).json({ message: 'That email is already registered.' });
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is required. Copy server/.env.example to server/.env and set a secret.');
  }

  mongoose
    .connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pulseworks')
    .then(() => {
      app.listen(port, () => console.log(`PulseWorks API ready at http://localhost:${port}`));
    })
    .catch((error) => {
      console.error('Could not connect to MongoDB:', error.message);
      process.exitCode = 1;
    });
}
