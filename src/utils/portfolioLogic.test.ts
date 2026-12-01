import test from 'node:test';
import assert from 'node:assert/strict';
import profileData from '../data/profile.json';
import aboutData from '../data/about.json';
import experienceData from '../data/experience.json';
import projectsData from '../data/projects.json';
import skillsData from '../data/skills.json';
import educationData from '../data/education.json';
import contactData from '../data/contact.json';
import socialLinksData from '../data/socialLinks.json';
import {
  validateContactForm,
  formatInquiryClipboardText,
  getProjectCategories,
  filterProjectsByCategory,
  isConfiguredUrl,
} from './portfolioLogic';

test('validateContactForm rejects empty submission with field errors', () => {
  const result = validateContactForm({
    name: '   ',
    email: '',
    subject: '',
    message: '',
  });
  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.subject);
  assert.ok(result.errors.message);
});

test('validateContactForm rejects invalid email and short message', () => {
  const result = validateContactForm({
    name: 'Amal',
    email: 'invalid-email',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.equal(result.isValid, false);
  assert.equal(result.errors.name, undefined);
  assert.equal(result.errors.email, 'Please enter a valid email address.');
  assert.ok(result.errors.subject);
  assert.ok(result.errors.message);
});

test('validateContactForm accepts valid input and trims values', () => {
  const result = validateContactForm({
    name: '  Kasun Silva  ',
    email: ' kasun@example.com ',
    subject: '  Project Inquiry  ',
    message: '  We would like to discuss a full-stack React application.  ',
  });
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.sanitized.name, 'Kasun Silva');
  assert.equal(result.sanitized.email, 'kasun@example.com');
});

test('formatInquiryClipboardText builds readable plain-text summary', () => {
  const text = formatInquiryClipboardText(
    {
      name: 'Kasun Silva',
      email: 'kasun@example.com',
      subject: 'Collaboration',
      message: 'Let us connect regarding a Node.js and React project.',
    },
    'Naveen Lakmal',
  );
  assert.match(text, /To: Naveen Lakmal/);
  assert.match(text, /From: Kasun Silva <kasun@example\.com>/);
  assert.match(text, /Subject: Collaboration/);
});

test('project filtering derives categories and filters accurately', () => {
  const categories = getProjectCategories(projectsData.items);
  assert.equal(categories[0], 'All');
  assert.ok(categories.includes('Full Stack'));
  assert.ok(categories.includes('AI & Automation'));
  assert.ok(categories.includes('Frontend'));

  const allProjects = filterProjectsByCategory(projectsData.items, 'All');
  assert.equal(allProjects.length, 5);

  const aiProjects = filterProjectsByCategory(
    projectsData.items,
    'AI & Automation',
  );
  assert.equal(aiProjects.length, 1);
  assert.equal(aiProjects[0].id, 'whatsapp-ai-chatbot');
});

test('isConfiguredUrl distinguishes configured URLs from empty or TODO placeholders', () => {
  assert.equal(isConfiguredUrl(''), false);
  assert.equal(isConfiguredUrl('TODO'), false);
  assert.equal(isConfiguredUrl('https://github.com/naveen'), true);
  assert.equal(isConfiguredUrl('mailto:naveen@example.com'), true);
  assert.equal(isConfiguredUrl('/assets/cv.pdf'), true);
});

test('JSON content files contain required authentic Naveen Lakmal details without fabricated data', () => {
  assert.equal(profileData.name, 'Naveen Lakmal');
  assert.equal(profileData.title, 'Full Stack Developer');
  assert.equal(profileData.company, 'MobiOs Private Limited');
  assert.equal(aboutData.locationCard.city, 'Sri Lanka');
  assert.equal(experienceData.company, 'MobiOs Private Limited');
  assert.equal(projectsData.items.length, 5);
  assert.equal(skillsData.categories.length, 4);
  assert.equal(educationData.items.length, 2);
  assert.equal(
    educationData.items[0].institution,
    'Institute of Computer Engineering Technology (Pvt) Ltd',
  );
  assert.equal(educationData.items[0].duration, 'Jun 2023 – Jan 2024');
  assert.equal(educationData.items[1].institution, 'University of Moratuwa');
  assert.equal(educationData.items[1].duration, 'Dec 2024 – Jan 2028');
  assert.equal(contactData.email, 'lakmalnaveen28@gmail.com');
  assert.ok(socialLinksData.links.length >= 3);
});
