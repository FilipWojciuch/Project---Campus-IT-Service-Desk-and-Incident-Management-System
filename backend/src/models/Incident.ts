import mongoose, { Schema } from 'mongoose';

interface IIncident {
    title: string;
    description: string;
    category: string;
    status: string;
    reportedBy: mongoose.Types.ObjectId;
}

const incidentSchema = new Schema<IIncident>({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: ['Wi-Fi', 'Account Access', 'Hardware', 'Software', 'Other'],
        required: true
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved'],
        default: 'Open',
        required: true
    },
    reportedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

const Incident = mongoose.model<IIncident>('Incident', incidentSchema);

export default Incident;
