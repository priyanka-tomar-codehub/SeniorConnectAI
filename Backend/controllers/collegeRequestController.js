
import College from "../models/College.js";
import CollegeRequest from "../models/CollegeRequest.js";

export const submitCollegeRequest = async (req, res) => {
    try {
        const {
            collegeName,
            collegeCode,
            emailDomains,
            contactName,
            contactEmail,
            contactPhone
        } = req.body;

        if (
            !collegeName?.trim() ||
            !collegeCode?.trim() ||
            !contactName?.trim() ||
            !contactEmail?.trim() ||
            !contactPhone?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const normalizedCode = collegeCode.trim().toUpperCase();
        const normalizedEmail = contactEmail.trim().toLowerCase();

        // Check whether college code already exists
        const existingCollege = await College.findOne({
            code: normalizedCode
        });

        if (existingCollege) {
            return res.status(409).json({
                success: false,
                message: "College is already registered"
            });
        }

        // Check duplicate pending request
        const existingRequest = await CollegeRequest.findOne({
            collegeCode: normalizedCode,
            status: "pending"
        });

        if (existingRequest) {
            return res.status(409).json({
                success: false,
                message: "A request for this college is already pending"
            });
        }

        // Validate email domains
        if (
            emailDomains !== undefined &&
            (!Array.isArray(emailDomains) ||
             emailDomains.some(domain => typeof domain !== "string" || !domain.trim()))
        ) {
            return res.status(400).json({
                success: false,
                message: "Email domains must be a valid array"
            });
        }

        const request = await CollegeRequest.create({
            collegeName: collegeName.trim(),
            collegeCode: normalizedCode,
            emailDomains: (emailDomains || []).map(domain =>
                domain.trim().toLowerCase()
            ),
            contactName: contactName.trim(),
            contactEmail: normalizedEmail,
            contactPhone: contactPhone.trim(),
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "College registration request submitted successfully",
            data: {
                requestId: request._id,
                collegeName: request.collegeName,
                status: request.status
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
