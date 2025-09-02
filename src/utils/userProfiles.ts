// Utility functions for user profile management

export interface UserProfile {
  id: string;
  name: string;
  isActive: boolean;
}

export const defaultProfiles: UserProfile[] = [
  { id: 'profile1', name: 'Profile 1', isActive: true },
  { id: 'profile2', name: 'Profile 2', isActive: false },
  { id: 'profile3', name: 'Profile 3', isActive: false }
];

export const getCurrentProfile = (): UserProfile => {
  if (typeof window === 'undefined') {
    return defaultProfiles[0]; // Server-side rendering - return Profile 1
  }

  try {
    const savedProfileId = localStorage.getItem('selectedProfileId');
    if (savedProfileId) {
      return defaultProfiles.find(p => p.id === savedProfileId) || defaultProfiles[0];
    }
  } catch (error) {
    console.error('Error getting current profile:', error);
  }
  
  return defaultProfiles[0]; // Default to Profile 1
};

export const setCurrentProfile = (profileId: string): void => {
  if (typeof window === 'undefined') {
    return; // Server-side rendering
  }

  try {
    localStorage.setItem('selectedProfileId', profileId);
    // Dispatch custom event to notify other components
    window.dispatchEvent(new CustomEvent('profileChanged', { detail: { profileId } }));
  } catch (error) {
    console.error('Error saving current profile:', error);
  }
};

export const getAllProfiles = (): UserProfile[] => {
  const currentProfile = getCurrentProfile();
  return defaultProfiles.map(profile => ({
    ...profile,
    isActive: profile.id === currentProfile.id
  }));
};