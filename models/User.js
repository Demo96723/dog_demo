import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: String, // Owner name
    dog: {
        name: String,
        breed: String,
        age: String,
        image: { type: String, default: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&q=80' },
        about: { type: String, default: 'New to Dog App!' },
        stats: {
            friends: { type: Number, default: 0 },
            playdates: { type: Number, default: 0 },
            followers: { type: Number, default: 0 }
        },
        activities: [String],
        gallery: [String],
        vaccination: { type: String, default: 'Unknown' }
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

// Transform _id to id for frontend compatibility
userSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        delete ret._id;
        delete ret.password;
    }
});

export const User = mongoose.model('User', userSchema);
