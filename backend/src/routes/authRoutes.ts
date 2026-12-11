import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import jwt from 'jsonwebtoken';

const router = express.Router();

// REGISTER ROUTE
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password){
            return res.status(400).json({message: 'Please provide a name, email and password.'});
        }
        const existingUser = await User.findOne({ email });

        if (existingUser){
            return res.status(409).json({message: 'An account with this email already exists.'});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: 'Student'
        });

        await newUser.save();
        return res.status(201).json({
            message: 'Account registered successfully.',
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        console.error('Registration error:',error);
        return res.status(500).json({
            message: 'An error occurred during registration.'
        });
    }
});

// LOGIN ROUTE
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide an email and password.'
            });
        }
        const user = await User.findOne({ email });
        if(!user){
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }
        const passwordMatch = await bcrypt.compare(password,user.password);
        if (!passwordMatch){
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }
        const jwtSecret = process.env.JWT_SECRET
        if (!jwtSecret) {
            throw new Error('JWT_SECRET is not defined.');
        }
        const token = jwt.sign(
            {
                userId: user._id.toString(),
                role:user.role
            },
            jwtSecret,
            {
                expiresIn: '1h'
            }
        );

        return res.status(200).json({
            message: 'Login successful.',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
        } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            message: 'An error occurred during login.'
        });
    }
});


export default router;