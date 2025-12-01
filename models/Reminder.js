import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    date: String,
    type: { type: String, default: 'info' },
    completed: { type: Boolean, default: false }
}, { timestamps: true });

reminderSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
    }
});

export const Reminder = mongoose.model('Reminder', reminderSchema);
