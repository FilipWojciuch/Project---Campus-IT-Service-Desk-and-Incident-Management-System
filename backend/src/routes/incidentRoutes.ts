import express from 'express';
import Incident from '../models/Incident';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.use(protect);

// Create an incident
router.post('/', async (req, res) => {
    try {
        const { title, description, category } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                message: 'Please provide a title, description and category.'
            });
        }

        const incident = new Incident({
            title,
            description,
            category,
            reportedBy: req.user!.userId
        });

        await incident.save();

        return res.status(201).json({
            message: 'Incident created successfully.',
            incident
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Could not create incident.'
        });
    }
});

// View incidents
router.get('/', async (req, res) => {
    try {
        const filter = req.user!.role === 'Student'
            ? { reportedBy: req.user!.userId }
            : {};

        const incidents = await Incident.find(filter)
            .populate('reportedBy', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json(incidents);

    } catch (error) {
        return res.status(500).json({
            message: 'Could not retrieve incidents.'
        });
    }
});

// View one incident
router.get('/:id', async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id)
            .populate('reportedBy', 'name email');

        if (!incident) {
            return res.status(404).json({
                message: 'Incident not found.'
            });
        }

        if (
            req.user!.role === 'Student' &&
            incident.reportedBy._id.toString() !== req.user!.userId
        ) {
            return res.status(403).json({
                message: 'You cannot access this incident.'
            });
        }

        return res.status(200).json(incident);

    } catch (error) {
        return res.status(400).json({
            message: 'Invalid incident ID.'
        });
    }
});

// Update an incident
router.put('/:id', async (req, res) => {
    try {
        if (
            req.user!.role !== 'IT Staff' &&
            req.user!.role !== 'Administrator'
        ) {
            return res.status(403).json({
                message: 'You do not have permission to update incidents.'
            });
        }

        const { title, description, category, status } = req.body;

        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({
                message: 'Incident not found.'
            });
        }

        if (title !== undefined) incident.title = title;
        if (description !== undefined) incident.description = description;
        if (category !== undefined) incident.category = category;
        if (status !== undefined) incident.status = status;

        await incident.save();

        return res.status(200).json({
            message: 'Incident updated successfully.',
            incident
        });

    } catch (error) {
        return res.status(400).json({
            message: 'Could not update incident.'
        });
    }
});

// Delete an incident
router.delete('/:id', async (req, res) => {
    try {
        if (req.user!.role !== 'Administrator') {
            return res.status(403).json({
                message: 'Only administrators can delete incidents.'
            });
        }

        const incident = await Incident.findByIdAndDelete(req.params.id);

        if (!incident) {
            return res.status(404).json({
                message: 'Incident not found.'
            });
        }

        return res.status(200).json({
            message: 'Incident deleted successfully.'
        });

    } catch (error) {
        return res.status(400).json({
            message: 'Could not delete incident.'
        });
    }
});

export default router;
