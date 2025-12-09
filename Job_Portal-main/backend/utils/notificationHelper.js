import Notification from '../models/Notification.js';

export const createNotification = async (userId, type, title, message, data = {}) => {
  try {
    const notification = new Notification({
      user: userId,
      type,
      title,
      message,
      data
    });

    await notification.save();
    return notification;
  } catch (error) {
    console.error('Create Notification Error:', error);
    return null;
  }
};

export const notifyNewJob = async (io, job) => {
  // Notify all job seekers about new job
  io.emit('newJob', job);
  
  // You could also create database notifications for all job seekers
  // This would require fetching all job seeker IDs
};

export const notifyNewApplication = async (io, application, employerId, jobTitle) => {
  // Real-time notification
  io.to(`employer_${employerId}`).emit('newApplication', {
    application,
    jobTitle
  });

  // Database notification
  await createNotification(
    employerId,
    'newApplication',
    'New Job Application',
    `You have a new application for ${jobTitle}`,
    {
      applicationId: application._id,
      jobId: application.job
    }
  );
};

export const notifyApplicationStatus = async (io, applicantId, status, jobTitle, company) => {
  // Real-time notification
  io.to(`user_${applicantId}`).emit('applicationStatusUpdated', {
    status,
    jobTitle,
    company
  });

  // Database notification
  const statusMessages = {
    accepted: `Congratulations! Your application for ${jobTitle} at ${company} has been accepted!`,
    rejected: `Your application for ${jobTitle} at ${company} was not selected this time.`,
    pending: `Your application for ${jobTitle} at ${company} is under review.`
  };

  await createNotification(
    applicantId,
    'applicationStatusUpdate',
    'Application Status Update',
    statusMessages[status] || `Your application status has been updated to ${status}`,
    {
      status,
      jobTitle,
      company
    }
  );
};

export default {
  createNotification,
  notifyNewJob,
  notifyNewApplication,
  notifyApplicationStatus
};
