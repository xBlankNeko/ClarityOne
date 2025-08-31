// Utility functions for portfolio customization data

export interface PortfolioCustomization {
  portfolioSize: string;
  riskProfile: string;
  preferredAssetClasses: string[];
  investmentGoal: string;
}

export const getPortfolioCustomization = (): PortfolioCustomization | null => {
  if (typeof window === 'undefined') {
    return null; // Server-side rendering
  }

  try {
    const savedData = localStorage.getItem('portfolioCustomization');
    if (savedData) {
      return JSON.parse(savedData);
    }
  } catch (error) {
    console.error('Error parsing portfolio customization data:', error);
  }
  
  return null;
};

export const setPortfolioCustomization = (data: PortfolioCustomization): void => {
  if (typeof window === 'undefined') {
    return; // Server-side rendering
  }

  try {
    localStorage.setItem('portfolioCustomization', JSON.stringify(data));
  } catch (error) {
    console.error('Error saving portfolio customization data:', error);
  }
};

export const getPortfolioSizeLabel = (value: string): string => {
  const options: Record<string, string> = {
    '1M-2M': '$1M–$2M',
    '2M-5M': '$2M–$5M',
    '5M-10M': '$5M–$10M',
    '10M+': '$10M+'
  };
  return options[value] || value;
};

export const getRiskProfileLabel = (value: string): string => {
  const options: Record<string, string> = {
    'conservative': 'Conservative',
    'balanced': 'Balanced',
    'aggressive': 'Aggressive'
  };
  return options[value] || value;
};

export const getAssetClassLabel = (value: string): string => {
  const options: Record<string, string> = {
    'stocks': 'Stocks',
    'bonds': 'Bonds',
    'real-estate': 'Real Estate',
    'crypto': 'Crypto',
    'other': 'Other'
  };
  return options[value] || value;
};

export const getInvestmentGoalLabel = (value: string): string => {
  const options: Record<string, string> = {
    'growth': 'Growth',
    'income': 'Income',
    'preservation': 'Preservation'
  };
  return options[value] || value;
};

// Generate a context string for AI that includes all portfolio customization data
export const generatePortfolioContext = (): string => {
  const data = getPortfolioCustomization();
  
  if (!data) {
    return 'No portfolio customization data available. User has not set their preferences yet.';
  }

  const portfolioSize = data.portfolioSize ? getPortfolioSizeLabel(data.portfolioSize) : 'Not specified';
  const riskProfile = data.riskProfile ? getRiskProfileLabel(data.riskProfile) : 'Not specified';
  const assetClasses = data.preferredAssetClasses.length > 0 
    ? data.preferredAssetClasses.map(getAssetClassLabel).join(', ')
    : 'Not specified';
  const investmentGoal = data.investmentGoal ? getInvestmentGoalLabel(data.investmentGoal) : 'Not specified';

  return `Portfolio Customization Context:
- Portfolio Size: ${portfolioSize}
- Risk Profile: ${riskProfile}
- Preferred Asset Classes: ${assetClasses}
- Investment Goal: ${investmentGoal}

Please tailor your recommendations and analysis based on these user preferences.`;
};