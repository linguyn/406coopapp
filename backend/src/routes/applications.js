import express from 'express';
export const applicationsRouter = express.Router();

import { isValidEmail, hasValidReason } from '../validate-services.js';
import { HTTPError } from '../errors.js';
import { authenticateToken } from '../server.js';
import { isValidCaller } from '../middleware/validation.js';
import Application from '../models/Application.js';
import Student from '../models/Student.js';

/**
 * @api {POST} /api/applications/submit
 * @description Submits a student application
 * @body {String} firstName - Student's first name
 * @body {String} lastName - Student's last name
 * @body {String} studentId - Student's ID
 * @body {String} schoolEmail - Student's school email
 * @body {Boolean} eligibleToWork - Eligible to work status
 * @body {String} reasonForJoining - Reason for joining (max 150 words)
 * @body {String} [portfolioLink] - Optional portfolio link
 * @success {201} {Object} - Application submitted successfully
 * @error {400} {Object} - Invalid or missing fields
 * @error {500} {Object} - Internal server error
 */

/**
 * @swagger
 * /api/applications/submit:
 *   post:
 *     summary: Submits an application
 *     description: Saves an application to the database and associates it with its student (email must match)
 *     tags:
 *       - Documents
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApplicationSubmitReq'
 *     responses:
 *       201:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApplicationSubmitRes'
 *       400:
 *         description: Request fields are required
 *       404:
 *         description: Student not found
 *       500: 
 *         description: Internal server error
 */

applicationsRouter.post('/submit', authenticateToken, async(req, res, next) => {
    const { firstName, lastName, studentId, schoolEmail, eligibility, reasonToApply, portfolioLink } = req.body;
    try {
        if (!firstName || !firstName.trim() || !lastName || !lastName.trim()) { throw new HTTPError("First and last name is required", 400); }        if (!studentId || !studentId.trim()) { throw new HTTPError("Student ID is required", 400); }
        if (!schoolEmail ||!isValidEmail(schoolEmail)) { throw new HTTPError("Valid school email is required", 400); }
        if (!studentId || !studentId.trim()) { throw new HTTPError("Student ID is required", 400); }
        if (!schoolEmail || !isValidEmail(schoolEmail)) { throw new HTTPError("Valid school email is required", 400); }
        if (typeof eligibility !== "boolean") { throw new HTTPError("Eligibility must be a boolean value", 400); }
        if (!reasonToApply || !hasValidReason(reasonToApply)) { throw new HTTPError("Reason to apply must be 150 words or less", 400); }

        if (req.user.role !== "student") { throw new HTTPError("Only students can submit applications", 403); }
        const studentUser = await Student.findById(req.user.userId);
        if (!studentUser) { throw new HTTPError("Student not found", 404); }
        if (!studentUser.isApplicant) { throw new HTTPError("You are already in the co-op program", 403); }

        const newApplication = new Application({ ...req.body, assignedStudent: studentUser._id });
        await newApplication.save();

        studentUser.status = "applied"; 
        await studentUser.save(); 

        return res.status(201).json({ 
            message: "Application submitted successfully", 
            applicationId: newApplication.id
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @swagger
 * /api/applications/update/{application_id}:
 *   patch:
 *     summary: Updates an application
 *     description: Finds a application based on the application id and email, and updates and returns their application
 *     tags:
 *       - Documents
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           example: "1241r3h0qidsakn"
 *         required: true
 *         description: The user's id
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApplicationUpdateReq'
 *     responses:
 *       200:
 *         description: Successfully updated the application
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApplicationUpdateRes'
 *       404:
 *         description: Student not found
 *       500:
 *         description: Internal server error
 */

applicationsRouter.patch('/update/:id', authenticateToken, async (req, res, next) => {
    try {
        const application = await Application.findById(req.params.id);
        if (!application) { throw new HTTPError("Application not found", 404); }
        if (!isValidCaller(req.user, String(application.assignedStudent))) { throw new HTTPError("Missing permissions to update this application", 403); }

        if (req.user.role === "student") {
            const studentUser = await Student.findById(req.user.userId);
            if (!studentUser?.isApplicant) { throw new HTTPError("You are already in the co-op program", 403); }
        }

        // the owner can't be changed through an update
        const updateData = { ...req.body, assignedStudent: application.assignedStudent };

        const updatedApplication = await Application.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );
        return res.status(200).json({
            message: "Application updated successfully",
            application: updatedApplication
        });
    } catch (error) {
        next(error);
    }
});