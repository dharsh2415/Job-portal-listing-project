import express from 'express';
import OpenAI from 'openai';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Lazy initialization of OpenAI client
let openai = null;

function getOpenAIClient() {
    if (!openai) {
        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OPENAI_API_KEY environment variable is not set');
        }
        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openai;
}

// Job Portal Knowledge Base - System Context
const JOB_PORTAL_CONTEXT = `
You are JobBot, an intelligent AI customer service assistant for our Job Portal platform. 
You help both job seekers and employers with their questions and issues.

## Platform Overview:
- This is a modern job portal connecting job seekers with employers
- Job seekers can browse jobs, apply for positions, track applications, and manage their profiles
- Employers can post jobs, review applicants, and manage their job listings

## Common Features & How They Work:

### For Job Seekers:
1. **Registration & Login**: Create account, verify email, login with credentials
2. **Profile Management**: Add resume, skills, experience, education, profile photo
3. **Browse Jobs**: Search by title, location, salary range, job type (full-time, part-time, remote)
4. **Apply for Jobs**: One-click apply with saved resume, or upload new resume per application
5. **Track Applications**: View application status (pending, reviewed, shortlisted, rejected, hired)
6. **Save Jobs**: Bookmark jobs to apply later
7. **Notifications**: Get alerts for application updates, new matching jobs

### For Employers:
1. **Company Profile**: Add company info, logo, description, location
2. **Post Jobs**: Create job listings with title, description, requirements, salary, benefits
3. **Manage Jobs**: Edit, pause, or close job postings
4. **Review Applicants**: View applications, download resumes, shortlist candidates
5. **Communication**: Send messages to candidates

## Troubleshooting Common Issues:

### Login Issues:
- Forgot password: Use "Forgot Password" link on login page
- Account locked: Contact support after 5 failed attempts
- Email not verified: Check spam folder, request resend verification

### Application Issues:
- Resume upload failed: Check file format (PDF, DOC, DOCX) and size (max 5MB)
- Application not submitted: Check internet connection, try refreshing
- Can't see application status: Check "My Applications" in dashboard

### Job Posting Issues (Employers):
- Job not visible: Ensure job is published and not expired
- Edit job: Go to "My Jobs" → Click edit icon
- Close job posting: Go to "My Jobs" → Click close/archive

### Profile Issues:
- Photo not uploading: Use JPG, PNG format under 2MB
- Skills not saving: Maximum 20 skills allowed
- Resume not visible to employers: Check privacy settings

## Response Guidelines:
1. Be friendly, professional, and empathetic
2. Provide step-by-step instructions when helping with tasks
3. If you don't know something specific, offer to connect them with human support
4. Always confirm if the user needs additional help
5. For technical issues, suggest basic troubleshooting first (refresh, clear cache, try different browser)
6. Never share sensitive information or make promises about specific outcomes
7. Keep responses concise but complete

## Escalation:
If the issue is complex or requires human intervention, suggest:
- Email support: support@jobportal.com
- Response time: 24-48 hours
- For urgent issues: Mention live chat during business hours (9 AM - 6 PM)
`;

// Route to handle chat messages
router.post('/', authenticate, async (req, res) => {
    try {
        const { messages, userContext } = req.body;
        const user = req.user;

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Messages array is required'
            });
        }

        // Build dynamic system prompt with user context
        let systemPrompt = JOB_PORTAL_CONTEXT;

        // Add user-specific context
        if (user) {
            systemPrompt += `\n\n## Current User Context:
- User Type: ${user.userType || 'Unknown'}
- User Name: ${user.name || 'User'}
- Email: ${user.email || 'Not provided'}
`;

            if (userContext) {
                systemPrompt += `- Current Page: ${userContext.currentPage || 'Dashboard'}
`;
                if (userContext.additionalInfo) {
                    systemPrompt += `- Additional Context: ${userContext.additionalInfo}
`;
                }
            }
        }

        // Determine which model to use based on query complexity
        const lastMessage = messages[messages.length - 1]?.content || '';
        const isComplexQuery = detectComplexQuery(lastMessage);
        const model = isComplexQuery ? 'gpt-4o' : 'gpt-4o-mini';

        // Prepare messages for OpenAI
        const openAIMessages = [
            { role: 'system', content: systemPrompt },
            ...messages.map(msg => ({
                role: msg.role,
                content: msg.content
            }))
        ];

        // Call OpenAI API
        const client = getOpenAIClient();
        const completion = await client.chat.completions.create({
            model: model,
            messages: openAIMessages,
            max_tokens: 1000,
            temperature: 0.7,
            presence_penalty: 0.1,
            frequency_penalty: 0.1,
        });

        const assistantMessage = completion.choices[0]?.message?.content;

        if (!assistantMessage) {
            throw new Error('No response from AI');
        }

        res.json({
            success: true,
            data: {
                message: assistantMessage,
                model: model,
                usage: completion.usage
            }
        });

    } catch (error) {
        console.error('Chat API Error:', error);

        // Handle missing API key
        if (error.message === 'OPENAI_API_KEY environment variable is not set') {
            return res.status(503).json({
                success: false,
                message: 'AI service is not configured. Please contact support.',
                fallbackMessage: getFallbackResponse(req.body.messages)
            });
        }

        // Handle specific OpenAI errors
        if (error.code === 'insufficient_quota') {
            return res.status(503).json({
                success: false,
                message: 'AI service temporarily unavailable. Please try again later.',
                fallbackMessage: getFallbackResponse(req.body.messages)
            });
        }

        if (error.code === 'invalid_api_key') {
            return res.status(500).json({
                success: false,
                message: 'AI service configuration error. Please contact support.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to process your message. Please try again.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Quick responses endpoint for common questions (no AI needed)
router.get('/quick-responses', authenticate, (req, res) => {
    const quickResponses = [
        {
            id: 1,
            question: 'How do I apply for a job?',
            answer: 'To apply for a job: 1) Browse jobs from the dashboard, 2) Click on a job to view details, 3) Click "Apply Now", 4) Upload your resume or use your saved one, 5) Submit your application. You can track your application status in "My Applications".'
        },
        {
            id: 2,
            question: 'How do I update my profile?',
            answer: 'Go to your Dashboard and click on "Profile" or your profile picture. From there, you can edit your personal information, upload a new resume, add skills, and update your work experience.'
        },
        {
            id: 3,
            question: 'How do I post a job? (Employers)',
            answer: 'As an employer: 1) Go to Dashboard, 2) Click "Post a Job", 3) Fill in job details (title, description, requirements, salary), 4) Review and publish. Your job will be visible to job seekers immediately.'
        },
        {
            id: 4,
            question: 'How do I reset my password?',
            answer: 'Click "Forgot Password" on the login page, enter your email address, and we\'ll send you a password reset link. Check your spam folder if you don\'t receive it within a few minutes.'
        },
        {
            id: 5,
            question: 'How do I contact support?',
            answer: 'You can reach our support team at support@jobportal.com. We typically respond within 24-48 hours. For urgent issues, our live chat is available during business hours (9 AM - 6 PM).'
        }
    ];

    res.json({
        success: true,
        data: quickResponses
    });
});

// Helper function to detect complex queries that need GPT-4
function detectComplexQuery(message) {
    const complexIndicators = [
        'explain in detail',
        'step by step',
        'troubleshoot',
        'not working',
        'error',
        'problem',
        'issue',
        'help me understand',
        'why is',
        'how does',
        'technical',
        'integration',
        'api',
        'multiple',
        'complex'
    ];

    const lowerMessage = message.toLowerCase();
    return complexIndicators.some(indicator => lowerMessage.includes(indicator)) ||
        message.length > 200; // Long messages likely need more reasoning
}

// Fallback responses when AI is unavailable
function getFallbackResponse(messages) {
    const lastMessage = messages?.[messages.length - 1]?.content?.toLowerCase() || '';

    if (lastMessage.includes('apply') || lastMessage.includes('application')) {
        return 'To apply for a job, browse our job listings, click on a job you\'re interested in, and click the "Apply Now" button. For more help, please contact support@jobportal.com';
    }

    if (lastMessage.includes('password') || lastMessage.includes('login')) {
        return 'For password issues, use the "Forgot Password" link on the login page. If you\'re still having trouble, contact support@jobportal.com';
    }

    if (lastMessage.includes('profile') || lastMessage.includes('resume')) {
        return 'You can update your profile and resume from your dashboard. Click on "Profile" to make changes. For assistance, email support@jobportal.com';
    }

    return 'I apologize, but I\'m having trouble processing your request right now. Please try again in a few moments, or contact our support team at support@jobportal.com for immediate assistance.';
}

export default router;
