export const translations = {
  auth: {
    errors: {
      fillAllFields: 'Please fill in all fields',
      authenticationFailed: 'Authentication failed',
    },
    success: {
      accountCreated: 'Account created! Check your email to verify.',
    },
    title: {
      login: 'Welcome Back',
      register: 'Create Account',
    },
    description: {
      login: 'Sign in to manage your timetable',
      register: 'Get started with smart notifications',
    },
    labels: {
      fullName: 'Full Name',
      phoneNumber: 'Phone Number',
      email: 'Email',
      password: 'Password',
      forgotPassword: 'ForgotPasssword',
      rememberMe: 'Remember me',
    },
    placeholders: {
      fullName: 'John Doe',
      phoneNumber: '+255712345678',
      email: 'you@example.com',
      password: '********',
    },
    actions: {
      wait: 'Please wait...',
      signIn: 'Sign In',
      createAccount: 'Create Account',
      signUp: 'Sign up',
      signInLower: 'Sign in',
    },
    prompts: {
      noAccount: "Don't have an account?",
      hasAccount: 'Already have an account?',
    },
  },
  dashboard: {
    title: 'Welcome back,',
    fallbackName: 'Student',
    subtitle: "Here's an overview of your timetable",
    stats: {
      totalCourses: 'Total Courses',
      todayClasses: "Today's Classes",
      uploads: 'Uploads',
      notificationsSent: 'Notifications Sent',
    },
  },
  schedule: {
    title: 'My Schedule',
    activeCoursesSuffix: 'active courses',
    addCourse: 'Add Course',
    addCourseManually: 'Add Course Manually',
    labels: {
      courseName: 'Course Name',
      day: 'Day',
      startTime: 'Start Time',
      endTime: 'End Time',
      room: 'Room',
      lecturer: 'Lecturer',
    },
    addCourseButton: 'Add Course',
    classCountSuffix: 'class(es)',
    empty: {
      title: 'No courses yet',
      subtitle: 'Upload a timetable or add courses manually',
    },
    toasts: {
      removed: 'Schedule removed',
      added: 'Schedule added',
    },
  },
  upload: {
    title: 'Upload Timetable',
    subtitle: 'Upload a PDF or image of your timetable to extract course schedules',
    selectFile: 'Select File',
    supportedFormats: 'Supported formats: PDF, PNG, JPG, JPEG',
    dropTitle: 'Drop your timetable here',
    dropSubtitle: 'or click to browse files',
    processing: 'Processing...',
    uploadAndParse: 'Upload & Parse',
    toasts: {
      success: 'Timetable uploaded successfully!',
      failed: 'Upload failed',
    },
  },
  notifications: {
    title: 'Notification History',
    subtitle: 'Track all sent reminders',
    empty: {
      title: 'No notifications yet',
      subtitle: 'Reminders will appear here once sent',
    },
    reminders: {
      thirtyMin: '30 min',
      tenMin: '10 min',
      suffix: 'reminder',
    },
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage your profile and notification preferences',
    profile: {
      title: 'Profile',
      subtitle: 'Update your personal information',
      fullName: 'Full Name',
      phoneNumber: 'Phone Number',
    },
    notificationPreferences: {
      title: 'Notification Preferences',
      subtitle: 'Choose how you want to receive reminders',
      smsTitle: 'SMS Reminders',
      smsSubtitle: 'Receive text message reminders',
      voiceTitle: 'Voice Call Reminders',
      voiceSubtitle: 'Receive automated voice call reminders',
      reminder30Title: '30-Minute Reminder',
      reminder30Subtitle: 'Get notified 30 minutes before class',
      reminder10Title: '10-Minute Reminder',
      reminder10Subtitle: 'Get notified 10 minutes before class',
    },
    save: {
      saving: 'Saving...',
      button: 'Save Settings',
      success: 'Settings saved',
    },
  },
} as const;
