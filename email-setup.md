# Email Notification Setup Guide

## EmailJS Configuration

To enable email notifications, follow these steps:

### 1. Create EmailJS Account
1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

### 2. Create Email Service
1. Go to Email Services in your dashboard
2. Add a new service (Gmail, Outlook, etc.)
3. Follow the setup instructions for your email provider
4. Note your **Service ID**

### 3. Create Email Template
Create a template with these variables:
- `{{to_email}}` - Recipient email
- `{{student_name}}` - Student name
- `{{complaint_id}}` - Complaint ID
- `{{complaint_category}}` - Category
- `{{complaint_description}}` - Description
- `{{status}}` - Current status
- `{{date}}` - Submission date

### 4. Update Code
In `script.js`, replace:
- `YOUR_PUBLIC_KEY` with your EmailJS public key
- `YOUR_SERVICE_ID` with your service ID
- `YOUR_TEMPLATE_ID` with your template ID

### 5. Test Configuration
Submit a test complaint to verify email notifications work.

## Default User Credentials

### Students
- ID: `student123`, Password: `pass123`

### Staff
- ID: `staff456`, Password: `staff123`

### Admin
- ID: `admin`, Password: `admin123`

## Features Added

✅ **User Login System**
- Student, Staff, Admin roles
- Role-based access control

✅ **Attachment Upload**
- Images (JPG, PNG) and PDF support
- 5MB file size limit
- File preview and removal

✅ **Notification System**
- Real-time popup notifications
- Success, error, warning types
- Auto-dismiss after 5 seconds

✅ **Email Notifications**
- New complaint submissions
- Status update notifications
- EmailJS integration ready