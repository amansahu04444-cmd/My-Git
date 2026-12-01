const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
var ObjectId = require("mongodb").ObjectId;

dotenv.config();
const uri = process.env.MONGODB_URI;

let client;

async function connectToMongoDB() {
    if (!client) {
        client = new MongoClient(uri);
        await client.connect();
    }
}

async function signup(req, res) {
    const { username, email, password } = req.body;
    try {
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email and password are required' });
        }
        await connectToMongoDB();
        const db = client.db('github');
        const usersCollection = db.collection('users');

        const existingUser = await usersCollection.findOne({ 
            $or: [{ username }, { email }] 
        });
        if (existingUser) {
            return res.status(400).json({ message: 'Username or email already exists' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = { username, email, password: hashedPassword, repositories: [], followedUsers: [], starRepositories: [] };

        const result = await usersCollection.insertOne(newUser);

        const token = jwt.sign({ userId: result.insertedId, id: result.insertedId }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });
        res.status(201).json({ token, userId: result.insertedId });
    } catch (error) {
        console.error('Error signing up:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

async function login(req, res) {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        await connectToMongoDB();
        const db = client.db('github');
        const usersCollection = db.collection('users');

        const user = await usersCollection.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials!' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials!" });
        }

        const token = jwt.sign({ id: user._id, userId: user._id }, process.env.JWT_SECRET_KEY, { expiresIn: "1h" });
        res.json({ token, userId: user._id });
    } catch (err) {
        console.error("Error during login:", err.message);
        res.status(500).send("server error!");
    }
};

async function getAllUsers(req, res) {
    try {
        await connectToMongoDB();
        const db = client.db('github');
        const usersCollection = db.collection('users');

        const users = await usersCollection.find({}, { projection: { password: 0 } }).toArray();
        res.json(users);

    } catch (err) {
        console.error("Error during fetching users:", err.message);
        res.status(500).send("server error!");
    }
};

async function getUserProfile(req, res) {
    const currentId = req.params.id;

    try {
        if (!ObjectId.isValid(currentId)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }
        await connectToMongoDB();
        const db = client.db('github');
        const usersCollection = db.collection('users');

        const user = await usersCollection.findOne(
            { _id: new ObjectId(currentId) },
            { projection: { password: 0 } }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found!" });
        }
        res.json(user);

    } catch (err) {
        console.error("Error during fetching profile:", err.message);
        res.status(500).send("server error!");
    }
};

async function updateUserProfile(req, res) {
    const currentId = req.params.id;
    const { email, password } = req.body;

    try {
        if (!ObjectId.isValid(currentId)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }
        await connectToMongoDB();
        const db = client.db('github');
        const usersCollection = db.collection('users');

        let updateFields = {};
        if (email) updateFields.email = email;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            updateFields.password = hashedPassword;
        }

        const result = await usersCollection.findOneAndUpdate(
            { _id: new ObjectId(currentId) },
            { $set: updateFields },
            { returnDocument: "after", projection: { password: 0 } }
        );

        const updatedUser = result?.value ?? result;

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        if (updatedUser.password) {
            delete updatedUser.password;
        }

        res.status(200).json(updatedUser);

    } catch (err) {
        console.error("Error during updating profile:", err.message);
        res.status(500).send("server error!");
    }
};

async function deleteUserProfile(req, res) {
    const currentId = req.params.id;
    try {
        if (!ObjectId.isValid(currentId)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }
        await connectToMongoDB();
        const db = client.db('github');
        const usersCollection = db.collection('users');

        const result = await usersCollection.deleteOne({
            _id: new ObjectId(currentId),
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "User not found!" });
        }
        res.json({ message: "user profile deleted!" });

    } catch (err) {
        console.error("Error during deleting profile:", err.message);
        res.status(500).send("server error!");
    }
};

module.exports = {
    getAllUsers,
    signup,
    login,
    getUserProfile,
    updateUserProfile,
    deleteUserProfile
};