import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User.js';
import { Post } from './models/Post.js';
import { Reminder } from './models/Reminder.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    console.error('FATAL ERROR: JWT_SECRET is not defined.');
    process.exit(1);
}

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB...', err));

// Middleware
app.use(express.json());
app.use(cors());

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// --- Auth ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, ownerName, dogName, breed, age } = req.body;

        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ message: 'Username already taken' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            password: hashedPassword,
            name: ownerName,
            dog: {
                name: dogName,
                breed,
                age,
                // Default values are handled by Schema
            }
        });

        await newUser.save();

        const token = jwt.sign({ id: newUser.id }, JWT_SECRET, { expiresIn: '1h' });

        // Return user without password
        const userObj = newUser.toJSON();
        res.status(201).json({ token, user: userObj });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });

        if (user && await bcrypt.compare(password, user.password)) {
            const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
            res.json({ token, user: user.toJSON() });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Middleware to protect routes
const protect = (req, res, next) => {
    const bearer = req.headers.authorization;

    if (!bearer || !bearer.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = bearer.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (e) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
};

// --- Users ---
app.get('/api/users', protect, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.get('/api/users/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.put('/api/users/:id', protect, async (req, res) => {
    if (req.params.id !== req.userId) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    try {
        // Prevent password update through this route for simplicity
        delete req.body.password;
        delete req.body.username;

        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/users/:id/follow', protect, async (req, res) => {
    const currentUserId = req.userId;
    const targetUserId = req.params.id;

    if (currentUserId === targetUserId) {
        return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    try {
        const currentUser = await User.findById(currentUserId);
        const targetUser = await User.findById(targetUserId);

        if (!currentUser || !targetUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isFollowing = currentUser.following.includes(targetUserId);

        if (isFollowing) {
            // Unfollow
            currentUser.following = currentUser.following.filter(id => id.toString() !== targetUserId);
            targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUserId);
        } else {
            // Follow
            currentUser.following.push(targetUserId);
            targetUser.followers.push(currentUserId);
        }

        // Update stats
        currentUser.dog.stats.friends = currentUser.following.length;
        targetUser.dog.stats.followers = targetUser.followers.length;

        await currentUser.save();
        await targetUser.save();

        res.json(currentUser.toJSON());
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// --- Posts ---
app.get('/api/posts', protect, async (req, res) => {
    try {
        // Sort by newest first
        const posts = await Post.find().sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/posts', protect, async (req, res) => {
    try {
        const { caption, image } = req.body;
        const newPost = new Post({
            userId: req.userId,
            caption,
            image,
            time: 'Just now' // This will be overwritten by virtual/transform but kept for immediate response if needed
        });
        await newPost.save();
        res.status(201).json(newPost);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/posts/:id/like', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const isLiked = post.likedBy.includes(req.userId);

        if (isLiked) {
            post.likedBy = post.likedBy.filter(id => id.toString() !== req.userId);
            post.likes = Math.max(0, post.likes - 1);
        } else {
            post.likedBy.push(req.userId);
            post.likes += 1;
        }

        await post.save();

        // Add isLiked flag for the response
        const postObj = post.toJSON();
        postObj.isLiked = !isLiked;

        res.json(postObj);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/posts/:id/comment', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const user = await User.findById(req.userId);
        const { text } = req.body;

        const newComment = {
            userId: req.userId,
            username: user.dog.name,
            userImage: user.dog.image,
            text,
            timestamp: new Date()
        };

        post.commentsList.push(newComment);
        post.comments = post.commentsList.length;

        await post.save();
        res.status(201).json(newComment);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// --- Reminders ---
app.get('/api/reminders', protect, async (req, res) => {
    try {
        const reminders = await Reminder.find({ userId: req.userId, completed: false });
        res.json(reminders);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/reminders', protect, async (req, res) => {
    try {
        const { title, date, type } = req.body;
        const newReminder = new Reminder({
            userId: req.userId,
            title,
            date,
            type: type || 'info'
        });
        await newReminder.save();
        res.status(201).json(newReminder);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.put('/api/reminders/:id', protect, async (req, res) => {
    try {
        const reminder = await Reminder.findOne({ _id: req.params.id, userId: req.userId });
        if (!reminder) return res.status(404).json({ message: 'Reminder not found' });

        Object.assign(reminder, req.body);
        await reminder.save();
        res.json(reminder);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.delete('/api/reminders/:id', protect, async (req, res) => {
    try {
        const result = await Reminder.deleteOne({ _id: req.params.id, userId: req.userId });
        if (result.deletedCount === 0) return res.status(404).json({ message: 'Reminder not found' });
        res.json({ message: 'Reminder deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Catch-all route to serve index.html for client-side routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
