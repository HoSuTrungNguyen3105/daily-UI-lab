// Concepts — dữ liệu clone theo trang Atheros Learning /concepts (khảo sát 2026-12-08).
// Mỗi concept: tiêu đề + 1 danh mục + framework + cờ Pass (trả phí).
// 88 concept đầu tiên quan sát được trên trang gốc; 29 concept miễn phí, 59 concept gắn Pass.

export type ConceptFramework = 'native' | 'react';

export interface Concept {
  id: string;
  title: string;
  category: string;
  framework: ConceptFramework;
  pass: boolean;
}

/** Toàn bộ pill danh mục theo đúng thứ tự trên trang gốc. */
export const CONCEPT_CATEGORIES: string[] = [
  'Accordions', 'Avatars', 'Animations', 'Burgers', 'Buttons', 'Cards', 'Carousel', 'Checkboxes',
  'Custom Cursors', 'Drag and Drops', 'Dashboards', 'Data Visualisation', 'Dropdown Menus', 'Dropzones',
  'Footers', 'Form Controls', 'Galleries', 'Inputs', 'Logins', 'Layouts', 'Loaders', 'Menus', 'Modals',
  'Navigation Bars', 'Messaging', 'Password Checkers', 'Parallaxes', 'Payment Cards', 'Pagination',
  'Pricing', 'Profiles', 'Profile Cards', 'Search Bars', 'Scroll Snaps', 'Scrolling', 'Sidebars',
  'Sign Ups', 'Socials', 'Tables', 'Tabs', 'Toast Notifications', 'Toolbars', 'Vertical Tabs', 'Widgets',
  'AI Engineering', 'SQL', 'Three JS', 'Skeleton Loading', 'Mobile Screens', 'Theme Switchers',
  'Popovers', 'Steppers', 'Responsive Tips',
];

// [tiêu đề, danh mục, framework] — Pass tính theo danh sách FREE bên dưới.
const RAW: Array<[string, string, ConceptFramework]> = [
  ['Storeify Sidebar (light)', 'Sidebars', 'react'],
  ['Employees Table', 'Tables', 'react'],
  ['Notion Projects (Dark UI)', 'Dashboards', 'react'],
  ['Todo Drag & Drop', 'Drag and Drops', 'react'],
  ['Password Checker 3', 'Password Checkers', 'native'],
  ['Key Indicators Widget', 'Widgets', 'react'],
  ['Stock Market Watchlist', 'Data Visualisation', 'react'],
  ['Search Bar 1', 'Search Bars', 'native'],
  ['Card 6', 'Cards', 'native'],
  ['Aurora Wealth Sidebar', 'Sidebars', 'react'],
  ['20 Micro-interactions', 'Animations', 'native'],
  ['6 Machine Learning Concepts for AI Engineers in 2027', 'AI Engineering', 'react'],
  ['Unique Web Page Layouts Pt. 3', 'Layouts', 'native'],
  ['Animation Patterns Overview', 'Animations', 'native'],
  ['iOS Screen Layouts Overview', 'Mobile Screens', 'native'],
  ['12 Checks Before You Ship Pt. 1', 'Responsive Tips', 'native'],
  ['iOS Controls Overview', 'Mobile Screens', 'native'],
  ['Claude Code Mastery Pt. 2', 'AI Engineering', 'react'],
  ['Web Page Layouts Pt. 2', 'Layouts', 'native'],
  ['iOS Gestures Overview Pt. 3', 'Mobile Screens', 'native'],
  ['10 Distance Metrics in AI/ML Engineering Pt. 1', 'AI Engineering', 'react'],
  ['9 UI Details That Beat AI Slop', 'Responsive Tips', 'native'],
  ['iOS Feedback Patterns Pt. 1', 'Mobile Screens', 'native'],
  ['12 Agentic Coding Flaws', 'AI Engineering', 'react'],
  ['iOS Navigation Overview', 'Mobile Screens', 'native'],
  ['iOS Gestures Overview Pt. 2', 'Mobile Screens', 'native'],
  ['iOS Gestures Overview Pt. 1', 'Mobile Screens', 'native'],
  ['Scroll Patterns Overview', 'Scrolling', 'native'],
  ['CSS Border Radius', 'Layouts', 'native'],
  ['CSS Flexbox Concepts', 'Layouts', 'native'],
  ['CSS Grid Concepts', 'Layouts', 'native'],
  ['Web Page Layouts', 'Layouts', 'native'],
  ['Share Modal Dialog', 'Modals', 'react'],
  ['Responsive Design Tips', 'Responsive Tips', 'native'],
  ['Carousel', 'Carousel', 'native'],
  ['Masonry Grid', 'Galleries', 'native'],
  ['Skeleton Loading', 'Skeleton Loading', 'react'],
  ['Sidebar (Airbnb Style, Theme Switcher)', 'Sidebars', 'react'],
  ['Profile Dropdown (With Theme Switcher)', 'Dropdown Menus', 'react'],
  ['Bento Grid Features', 'Layouts', 'react'],
  ['SQL Joins', 'SQL', 'native'],
  ['Border Radius Playground', 'Widgets', 'native'],
  ['File Upload Dropzone (Airbnb Inspired)', 'Dropzones', 'react'],
  ['AI Popover Widgets', 'Popovers', 'react'],
  ['Pagination In Airbnb Style', 'Pagination', 'react'],
  ['Bento Grid', 'Layouts', 'react'],
  ['Messaging (Airbnb Style)', 'Messaging', 'react'],
  ['Magazine Layout', 'Layouts', 'native'],
  ['Responsive Sidebar Admin', 'Sidebars', 'react'],
  ['Password Validator', 'Password Checkers', 'native'],
  ['Responsive Login With Multiple Themes', 'Logins', 'react'],
  ['Timing Functions', 'Animations', 'native'],
  ['Responsive Breakpoints', 'Responsive Tips', 'native'],
  ['Pagination (Planets)', 'Pagination', 'react'],
  ['AI Profile Card (horizontal/vertical)', 'Profile Cards', 'react'],
  ['Responsive Footer (Theme Switcher)', 'Footers', 'react'],
  ['Holy Grail Layout With Skeleton', 'Skeleton Loading', 'native'],
  ['Login With SVG Animation', 'Logins', 'native'],
  ['Scientific Loaders Collection', 'Loaders', 'native'],
  ['Deployments Table (responsive and skeleton loading)', 'Tables', 'react'],
  ['Grid Layout with Skeleton Loading', 'Skeleton Loading', 'native'],
  ['AI Steppers', 'Steppers', 'react'],
  ['Messaging (dark/light theme)', 'Messaging', 'react'],
  ['Toast Notifications Overview', 'Toast Notifications', 'react'],
  ['Travel Cards Pagination (Theme Switcher)', 'Pagination', 'react'],
  ['Drag And Drop (AI Sprint)', 'Drag and Drops', 'react'],
  ['Resizable Table With Multiple Views (theme toggle)', 'Tables', 'react'],
  ['AI Popovers', 'Popovers', 'react'],
  ['Simple Login With Socials (light/dark)', 'Logins', 'react'],
  ['AI Styled Buttons', 'Buttons', 'react'],
  ['AI Form Fields', 'Form Controls', 'react'],
  ['Pagination Styles', 'Pagination', 'native'],
  ['Animated Modals', 'Modals', 'react'],
  ['Profile Dropdown For LLM Application', 'Dropdown Menus', 'react'],
  ['Table With Top LLMs', 'Tables', 'react'],
  ['AI Engineer Profile Card', 'Profile Cards', 'react'],
  ['Checkboxes 02', 'Checkboxes', 'native'],
  ['Password Validator (Light Theme Purple)', 'Password Checkers', 'native'],
  ['Project Toast Notifications (Light Theme)', 'Toast Notifications', 'react'],
  ['Theme Switcher', 'Theme Switchers', 'react'],
  ['Drag & Drop (Task Management)', 'Drag and Drops', 'react'],
  ['Password Validator (Light Theme)', 'Password Checkers', 'native'],
  ['Table Responsive & Sortable', 'Tables', 'react'],
  ['Luxury Hotels Pagination', 'Pagination', 'react'],
  ['Animated Dropdown With Theme Switcher', 'Dropdown Menus', 'react'],
  ['Profile (AI theme)', 'Profiles', 'react'],
  ['Storeify (dark)', 'Sidebars', 'react'],
  ['Competitors Table', 'Tables', 'react'],
];

// 29 concept không gắn Pass trên trang gốc (miễn phí ở mức xem trước).
const FREE = new Set([
  '20 Micro-interactions', 'CSS Grid Concepts', 'Share Modal Dialog', 'Carousel', 'Masonry Grid',
  'Bento Grid', 'Magazine Layout', 'Responsive Login With Multiple Themes',
  'Holy Grail Layout With Skeleton', 'Login With SVG Animation', 'Scientific Loaders Collection',
  'Deployments Table (responsive and skeleton loading)', 'Grid Layout with Skeleton Loading',
  'AI Steppers', 'Messaging (dark/light theme)', 'Toast Notifications Overview',
  'Drag And Drop (AI Sprint)', 'Resizable Table With Multiple Views (theme toggle)', 'AI Popovers',
  'AI Styled Buttons', 'Pagination Styles', 'Animated Modals', 'Table With Top LLMs',
  'AI Engineer Profile Card', 'Checkboxes 02', 'Password Validator (Light Theme Purple)',
  'Theme Switcher', 'Animated Dropdown With Theme Switcher', 'Storeify (dark)',
]);

const slug = (t: string) =>
  t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const CONCEPTS: Concept[] = RAW.map(([title, category, framework]) => ({
  id: slug(title),
  title,
  category,
  framework,
  pass: !FREE.has(title),
}));

/** Kiểu hình xem trước suy từ danh mục — dùng để vẽ mini-UI bằng CSS cho ô preview vuông. */
export type ConceptPreviewKind =
  | 'sidebar' | 'table' | 'modal' | 'form' | 'chart' | 'grid' | 'mobile' | 'chat' | 'loader' | 'default';

export function previewKind(category: string): ConceptPreviewKind {
  switch (category) {
    case 'Sidebars': case 'Navigation Bars': case 'Menus': case 'Vertical Tabs': return 'sidebar';
    case 'Tables': case 'Data Visualisation': return 'table';
    case 'Modals': case 'Popovers': case 'Dropdown Menus': return 'modal';
    case 'Logins': case 'Sign Ups': case 'Form Controls': case 'Inputs': case 'Password Checkers':
    case 'Checkboxes': case 'Steppers': return 'form';
    case 'Dashboards': case 'Widgets': case 'AI Engineering': case 'SQL': return 'chart';
    case 'Layouts': case 'Galleries': case 'Cards': case 'Profile Cards': case 'Mobile Screens':
    case 'Skeleton Loading': return category === 'Mobile Screens' ? 'mobile' : 'grid';
    case 'Messaging': case 'Socials': return 'chat';
    case 'Loaders': case 'Animations': case 'Scrolling': return 'loader';
    default: return 'default';
  }
}
