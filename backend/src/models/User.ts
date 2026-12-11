import mongoose, { Schema } from 'mongoose';

interface IUser {
    name: string;
    email: string;
    password: string;
    role: "Student" | "IT Staff" | "Administrator";
}

const userSchema = new Schema<IUser>({
    name: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unqiue: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
    },

    role: {
        type: String,
        enum: ["Student", "IT Staff", "Administrator"],
        default: "Student",
        required: true
    }
},  {

    timestamps:true
});

const User = mongoose.model<IUser>('User', userSchema);

export default User;

