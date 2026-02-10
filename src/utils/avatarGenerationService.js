/**
 * Service to generate consistent, stylized avatars for financial personalities.
 * Uses DiceBear API (Notionists style) for professional, distinctive looks.
 */

// Centralized bucket name configuration
export const AVATAR_BUCKET_NAME = 'avatar-uploads';

export const generateAvatarUrl = (name, gender = 'male', traits = {}) => {
  // Base configuration for a professional, sketch-style look (Notion-like)
  const baseUrl = 'https://api.dicebear.com/9.x/notionists/svg';
  
  // Base params
  const params = new URLSearchParams({
    seed: name, // Deterministic seed based on name
    scale: '100',
    backgroundColor: 'transparent', // Allow CSS to handle background
    radius: '0',
    ...traits
  });

  return `${baseUrl}?${params.toString()}`;
};

export const getInitials = (name) => {
  if (!name) return '??';
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

export const validateAvatarUrl = (url) => {
  // Simple validation to ensure it's a safe URL (basic XSS prevention)
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (e) {
    return false;
  }
};