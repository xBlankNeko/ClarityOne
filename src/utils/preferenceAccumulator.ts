// Utility for accumulating and storing user investment preferences from chat messages

export interface UserPreference {
  category: string;
  preference: string;
  timestamp: Date;
  source: string; // The message that contained this preference
}

export interface AccumulatedPreferences {
  investmentFocus?: string[]; // e.g., ['ESG', 'renewable energy', 'tech stocks']
  riskPreferences?: string[]; // e.g., ['low volatility', 'defensive']
  goals?: string[]; // e.g., ['retirement planning', 'legacy planning']
  restrictions?: string[]; // e.g., ['no tobacco', 'halal investments']
  timeHorizon?: string[]; // e.g., ['long-term', '5+ years']
  sectors?: string[]; // e.g., ['healthcare', 'technology', 'real estate']
  lastUpdated: Date;
  [key: string]: string[] | Date | undefined; // Index signature to allow dynamic access
}

const PREFERENCES_STORAGE_KEY = 'userInvestmentPreferences';

// Patterns to detect investment preferences in user messages
const PREFERENCE_PATTERNS = {
  investmentFocus: [
    /(?:interested in|focus on|prefer|like|want to invest in)\s*([^.!?]*?(?:ESG|renewable energy|green energy|sustainable|clean energy|solar|wind|tech|technology|healthcare|biotech|AI|artificial intelligence|crypto|cryptocurrency|bitcoin|ethereum|DeFi))/gi,
    /(?:ESG|sustainable|green|clean energy|renewable|solar|wind|carbon neutral)/gi,
    /(?:tech|technology|AI|artificial intelligence|machine learning|software|semiconductor)/gi,
    /(?:crypto|cryptocurrency|bitcoin|ethereum|DeFi|blockchain)/gi
  ],
  riskPreferences: [
    /(?:risk averse|conservative|low risk|defensive|stable|preserve capital|capital preservation)/gi,
    /(?:high risk|aggressive|growth|volatile|speculative)/gi,
    /(?:balanced|moderate|diversified)/gi
  ],
  goals: [
    /(?:retirement|retire|pension|401k|IRA)/gi,
    /(?:legacy|inheritance|estate planning|pass down|children|family)/gi,
    /(?:income|dividend|cash flow|regular payments)/gi,
    /(?:growth|wealth building|long.?term appreciation)/gi,
    /(?:education|college|university|tuition)/gi,
    /(?:house|home|real estate|property)/gi
  ],
  restrictions: [
    /(?:no|avoid|don't want|against|exclude)\s*([^.!?]*?(?:tobacco|alcohol|gambling|weapons|fossil fuel|oil|coal))/gi,
    /(?:halal|sharia|islamic|ethical|socially responsible)/gi,
    /(?:vegan|vegetarian|animal.?free)/gi
  ],
  timeHorizon: [
    /(?:long.?term|5\+?\s*years?|decade|10\+?\s*years?|retirement)/gi,
    /(?:short.?term|1-2\s*years?|near.?term|immediate)/gi,
    /(?:medium.?term|3-5\s*years?|intermediate)/gi
  ],
  sectors: [
    /(?:healthcare|pharma|biotech|medical)/gi,
    /(?:technology|tech|software|hardware)/gi,
    /(?:finance|banking|fintech)/gi,
    /(?:energy|oil|gas|renewable)/gi,
    /(?:real estate|property|REIT)/gi,
    /(?:consumer|retail|e-commerce)/gi
  ]
};

// Extract preferences from a user message
export function extractPreferences(message: string): UserPreference[] {
  const preferences: UserPreference[] = [];
  const timestamp = new Date();

  for (const [category, patterns] of Object.entries(PREFERENCE_PATTERNS)) {
    for (const pattern of patterns) {
      const matches = message.match(pattern);
      if (matches) {
        matches.forEach(match => {
          // Clean up the match and add it as a preference
          const cleanedMatch = match.trim().toLowerCase();
          if (cleanedMatch.length > 2) { // Avoid very short matches
            preferences.push({
              category,
              preference: cleanedMatch,
              timestamp,
              source: message.substring(0, 100) + (message.length > 100 ? '...' : '')
            });
          }
        });
      }
    }
  }

  return preferences;
}

// Get accumulated preferences from localStorage
export function getAccumulatedPreferences(): AccumulatedPreferences {
  if (typeof window === 'undefined') {
    return { lastUpdated: new Date() };
  }

  try {
    const stored = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Convert timestamp strings back to Date objects
      parsed.lastUpdated = new Date(parsed.lastUpdated);
      return parsed;
    }
  } catch (error) {
    console.error('Error loading accumulated preferences:', error);
  }

  return { lastUpdated: new Date() };
}

// Add new preferences to accumulated preferences
export function updateAccumulatedPreferences(newPreferences: UserPreference[]): void {
  if (typeof window === 'undefined' || newPreferences.length === 0) {
    return;
  }

  try {
    const current = getAccumulatedPreferences();

    // Group new preferences by category
    const groupedNew = newPreferences.reduce((acc, pref) => {
      if (!acc[pref.category]) acc[pref.category] = [];
      acc[pref.category].push(pref.preference);
      return acc;
    }, {} as Record<string, string[]>);

    // Merge with existing preferences, avoiding duplicates
    for (const [category, preferences] of Object.entries(groupedNew)) {
      if (category === 'lastUpdated') continue; // Skip the lastUpdated field
      
      const currentArray = (current[category] as string[]) || [];
      const newUniquePrefs = preferences.filter(pref => 
        !currentArray.some((existing: string) => existing.toLowerCase() === pref.toLowerCase())
      );
      current[category] = [...currentArray, ...newUniquePrefs] as string[];
    }

    current.lastUpdated = new Date();

    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(current));
  } catch (error) {
    console.error('Error updating accumulated preferences:', error);
  }
}

// Generate context string for AI based on accumulated preferences
export function generatePreferencesContext(): string {
  const prefs = getAccumulatedPreferences();

  const sections: string[] = [];

  if (prefs.investmentFocus && prefs.investmentFocus.length > 0) {
    sections.push(`Investment Focus: ${prefs.investmentFocus.join(', ')}`);
  }

  if (prefs.riskPreferences && prefs.riskPreferences.length > 0) {
    sections.push(`Risk Preferences: ${prefs.riskPreferences.join(', ')}`);
  }

  if (prefs.goals && prefs.goals.length > 0) {
    sections.push(`Investment Goals: ${prefs.goals.join(', ')}`);
  }

  if (prefs.restrictions && prefs.restrictions.length > 0) {
    sections.push(`Investment Restrictions: ${prefs.restrictions.join(', ')}`);
  }

  if (prefs.timeHorizon && prefs.timeHorizon.length > 0) {
    sections.push(`Time Horizon: ${prefs.timeHorizon.join(', ')}`);
  }

  if (prefs.sectors && prefs.sectors.length > 0) {
    sections.push(`Sector Preferences: ${prefs.sectors.join(', ')}`);
  }

  if (sections.length === 0) {
    return 'No specific investment preferences have been expressed yet in the conversation.';
  }

  return `Accumulated Investment Preferences (from conversation history):
${sections.map(section => `- ${section}`).join('\n')}

Please consider these preferences when providing investment advice and recommendations.`;
}

// Clear all accumulated preferences (useful for testing or reset)
export function clearAccumulatedPreferences(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(PREFERENCES_STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing accumulated preferences:', error);
  }
}