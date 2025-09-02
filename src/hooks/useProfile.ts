// React hook for profile management
'use client';

import { useState, useEffect } from 'react';
import { 
  Profile, 
  getSelectedProfile, 
  setSelectedProfile,
  getProfileById
} from '@/utils/profileManagement';

export const useProfile = () => {
  const [currentProfile, setCurrentProfile] = useState<Profile>(getSelectedProfile());

  useEffect(() => {
    // Set initial profile
    setCurrentProfile(getSelectedProfile());

    // Listen for profile changes
    const handleProfileChange = (event: CustomEvent) => {
      const profileId = event.detail.profileId;
      const profile = getProfileById(profileId);
      if (profile) {
        setCurrentProfile(profile);
      }
    };

    window.addEventListener('profileChanged', handleProfileChange as EventListener);
    
    return () => {
      window.removeEventListener('profileChanged', handleProfileChange as EventListener);
    };
  }, []);

  const updateProfile = (profileId: string) => {
    setSelectedProfile(profileId);
  };

  return {
    currentProfile,
    updateProfile
  };
};