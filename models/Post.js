import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    caption: String,
    image: String,
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    type: { type: String, default: 'image' },
    // We'll store who liked it to compute isLiked
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    commentsList: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: String,
        userImage: String,
        text: String,
        timestamp: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

postSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        // Calculate time string for frontend (e.g., "2 hours ago")
        // For simplicity, we'll just return the createdAt date string or handle it in the controller
        ret.time = new Date(ret.createdAt).toLocaleDateString();
    }
});

export const Post = mongoose.model('Post', postSchema);
