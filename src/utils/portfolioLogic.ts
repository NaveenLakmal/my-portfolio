export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export interface ContactValidationResult {
  isValid: boolean;
  errors: ContactFormErrors;
  sanitized: ContactFormValues;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  featured: boolean;
  description: string;
  highlights: string[];
  technologies: string[];
  image: string;
  imageAlt: string;
  visualType: string;
  githubUrl: string;
  liveUrl: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  values: ContactFormValues,
): ContactValidationResult {
  const sanitized: ContactFormValues = {
    name: values.name.trim(),
    email: values.email.trim(),
    subject: values.subject.trim(),
    message: values.message.trim(),
  };

  const errors: ContactFormErrors = {};

  if (!sanitized.name) {
    errors.name = 'Please enter your name.';
  } else if (sanitized.name.length < 2) {
    errors.name = 'Name should be at least 2 characters.';
  }

  if (!sanitized.email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(sanitized.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!sanitized.subject) {
    errors.subject = 'Please enter a subject for your message.';
  } else if (sanitized.subject.length < 3) {
    errors.subject = 'Subject should be at least 3 characters.';
  }

  if (!sanitized.message) {
    errors.message = 'Please write a short message.';
  } else if (sanitized.message.length < 10) {
    errors.message = 'Message should be at least 10 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

export function formatInquiryClipboardText(
  values: ContactFormValues,
  recipientName: string,
): string {
  return [
    `To: ${recipientName}`,
    `From: ${values.name.trim()} <${values.email.trim()}>`,
    `Subject: ${values.subject.trim()}`,
    '',
    values.message.trim(),
  ].join('\n');
}

export function getProjectCategories(projects: ProjectItem[]): string[] {
  const seen = new Set<string>();
  const categories = ['All'];

  for (const project of projects) {
    const trimmed = project.category.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      categories.push(trimmed);
    }
  }

  return categories;
}

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: string,
): ProjectItem[] {
  if (!category || category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function isConfiguredUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) {
    return false;
  }
  const value = rawUrl.trim();
  if (!value || value.toUpperCase() === 'TODO') {
    return false;
  }
  return (
    value.startsWith('https://') ||
    value.startsWith('http://') ||
    value.startsWith('mailto:') ||
    value.startsWith('/')
  );
}
