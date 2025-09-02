// Profile Management System for ClarityOne

export interface Profile {
  id: string;
  name: string;
  money: string;
  risk: string;
  assetClasses: string[];
  investmentGoal: string;
}

// Predefined profiles as specified in requirements
export const PREDEFINED_PROFILES: Profile[] = [
  {
    id: 'profile1',
    name: 'Profile 1',
    money: '$1,200,000',
    risk: 'Conservative',
    assetClasses: ['Stocks', 'Bonds'],
    investmentGoal: 'Preservation'
  },
  {
    id: 'profile2', 
    name: 'Profile 2',
    money: '$2,800,000',
    risk: 'Balanced',
    assetClasses: ['Stocks', 'Real Estate', 'Crypto'],
    investmentGoal: 'Growth'
  },
  {
    id: 'profile3',
    name: 'Profile 3', 
    money: '$4,600,000',
    risk: 'Aggressive',
    assetClasses: ['Stocks', 'Crypto', 'Other'],
    investmentGoal: 'Income'
  }
];

const SELECTED_PROFILE_KEY = 'selectedProfile';

// Get currently selected profile from localStorage
export const getSelectedProfile = (): Profile => {
  if (typeof window === 'undefined') {
    return PREDEFINED_PROFILES[0]; // Default to Profile 1 for SSR
  }

  try {
    const savedProfileId = localStorage.getItem(SELECTED_PROFILE_KEY);
    if (savedProfileId) {
      const profile = PREDEFINED_PROFILES.find(p => p.id === savedProfileId);
      if (profile) {
        return profile;
      }
    }
  } catch (error) {
    console.error('Error getting selected profile:', error);
  }
  
  // Default to Profile 1 if nothing saved or error occurred
  return PREDEFINED_PROFILES[0];
};

// Set the selected profile in localStorage
export const setSelectedProfile = (profileId: string): void => {
  if (typeof window === 'undefined') {
    return; // Server-side rendering
  }

  try {
    localStorage.setItem(SELECTED_PROFILE_KEY, profileId);
    // Dispatch custom event to notify other components of profile change
    window.dispatchEvent(new CustomEvent('profileChanged', { 
      detail: { profileId } 
    }));
  } catch (error) {
    console.error('Error saving selected profile:', error);
  }
};

// Get profile by ID
export const getProfileById = (profileId: string): Profile | null => {
  return PREDEFINED_PROFILES.find(p => p.id === profileId) || null;
};

// Generate a context string for AI that includes the selected user profile details
export const generateProfileContext = (): string => {
  const profile = getSelectedProfile();
  
  return `User Profile Context:
- Name: ${profile.name}
- Portfolio Value: ${profile.money}
- Risk Tolerance: ${profile.risk}
- Preferred Asset Classes: ${profile.assetClasses.join(', ')}
- Investment Goal: ${profile.investmentGoal}

As a professional wealth manager, please provide personalized investment recommendations and advice tailored specifically to this client's profile, risk tolerance, and investment objectives.`;
};