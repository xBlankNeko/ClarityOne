'use client';

import { useState, useEffect } from 'react';
import { UserProfile, getCurrentProfile, setCurrentProfile, getAllProfiles } from '@/utils/userProfiles';

export const useUserProfile = () => {
  const [currentProfile, setCurrentProfileState] = useState<UserProfile>({ id: 'profile1', name: 'Profile 1', isActive: true }); // Default fallback
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);
  const [isClient, setIsClient] = useState(false);

  // Handle client-side hydration
  useEffect(() => {
    setIsClient(true);
    const profile = getCurrentProfile();
    setCurrentProfileState(profile);
    setAllProfiles(getAllProfiles());
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const handleProfileChange = () => {
      const newProfile = getCurrentProfile();
      setCurrentProfileState(newProfile);
      setAllProfiles(getAllProfiles());
    };

    // Listen for profile changes
    window.addEventListener('profileChanged', handleProfileChange as EventListener);
    
    return () => {
      window.removeEventListener('profileChanged', handleProfileChange as EventListener);
    };
  }, [isClient]);

  const switchProfile = (profileId: string) => {
    if (!isClient) return;
    
    setCurrentProfile(profileId);
    const newProfile = getCurrentProfile();
    setCurrentProfileState(newProfile);
    setAllProfiles(getAllProfiles());
  };

  return {
    currentProfile,
    allProfiles,
    switchProfile,
    isClient
  };
};