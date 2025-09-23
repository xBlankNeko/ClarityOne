'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const quizQuestions: Question[] = [
  {
    id: 1,
    question: "What is the primary benefit of portfolio diversification?",
    options: [
      "Maximizing returns",
      "Reducing risk",
      "Avoiding taxes", 
      "Increasing liquidity"
    ],
    correctAnswer: 1,
    explanation: "Diversification helps reduce risk by spreading investments across different asset classes."
  },
  {
    id: 2,
    question: "Which investment typically carries the highest risk?",
    options: [
      "Government bonds",
      "Blue-chip stocks",
      "Startup equity",
      "Bank deposits"
    ],
    correctAnswer: 2,
    explanation: "Startup equity investments carry the highest risk due to their uncertain nature and high failure rates."
  },
  {
    id: 3,
    question: "What does ESG investing focus on?",
    options: [
      "Emergency Stock Gains",
      "Environmental, Social, and Governance factors",
      "European Stock Guidelines",
      "Enhanced Security Guidelines"
    ],
    correctAnswer: 1,
    explanation: "ESG investing considers Environmental, Social, and Governance factors alongside financial returns."
  }
];

export default function Onboarding() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    investmentGoal: '',
    riskTolerance: '',
    experience: ''
  });
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  const steps = [
    'Welcome',
    'Personal Info',
    'Investment Profile',
    'Knowledge Quiz',
    'Congratulations'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleAnswerSubmit = () => {
    if (selectedAnswer === null) return;
    
    const isCorrect = selectedAnswer === quizQuestions[currentQuestion].correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setCurrentStep(4);
    }
  };

  const handleCompleteOnboarding = () => {
    // Save user data and redirect to dashboard
    localStorage.setItem('userProfile', JSON.stringify({
      ...formData,
      quizScore: score,
      level: 1,
      xp: score * 100,
      badges: score >= 2 ? ['knowledge-seeker'] : []
    }));
    router.push('/dashboard');
  };

  const renderWelcome = () => (
    <div className="text-center space-y-6">
      <div className="text-6xl">🎯</div>
      <h1 className="text-4xl font-bold text-gray-900">Welcome to ClarityOne!</h1>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto">
        Your journey to financial clarity begins here. Let&apos;s get you set up with a personalized investment experience.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-blue-50 p-6 rounded-xl">
          <div className="text-3xl mb-3">📊</div>
          <h3 className="font-semibold text-gray-900">Portfolio Insights</h3>
          <p className="text-sm text-gray-600">Track and analyze your investments</p>
        </div>
        <div className="bg-green-50 p-6 rounded-xl">
          <div className="text-3xl mb-3">🎓</div>
          <h3 className="font-semibold text-gray-900">Learn & Grow</h3>
          <p className="text-sm text-gray-600">Enhance your financial knowledge</p>
        </div>
        <div className="bg-purple-50 p-6 rounded-xl">
          <div className="text-3xl mb-3">🏆</div>
          <h3 className="font-semibold text-gray-900">Achievements</h3>
          <p className="text-sm text-gray-600">Earn badges and level up</p>
        </div>
      </div>
      <button
        onClick={() => setCurrentStep(1)}
        className="mt-8 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        Get Started
      </button>
    </div>
  );

  const renderPersonalInfo = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-4xl mb-4">👋</div>
        <h2 className="text-3xl font-bold text-gray-900">Let&apos;s get to know you</h2>
        <p className="text-gray-600">We&apos;ll use this information to personalize your experience</p>
      </div>
      
      <div className="space-y-4 max-w-md mx-auto">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your full name"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your email"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Investment Experience</label>
          <select
            value={formData.experience}
            onChange={(e) => handleInputChange('experience', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select your experience level</option>
            <option value="beginner">Beginner (0-2 years)</option>
            <option value="intermediate">Intermediate (2-5 years)</option>
            <option value="advanced">Advanced (5+ years)</option>
          </select>
        </div>
        
        <button
          onClick={() => setCurrentStep(2)}
          disabled={!formData.name || !formData.email || !formData.experience}
          className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );

  const renderInvestmentProfile = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-4xl mb-4">🎯</div>
        <h2 className="text-3xl font-bold text-gray-900">Investment Profile</h2>
        <p className="text-gray-600">Help us understand your investment goals and preferences</p>
      </div>
      
      <div className="space-y-6 max-w-lg mx-auto">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Primary Investment Goal</label>
          <div className="space-y-2">
            {[
              { value: 'wealth-building', label: '💰 Wealth Building', desc: 'Long-term growth and accumulation' },
              { value: 'preservation', label: '🛡️ Capital Preservation', desc: 'Protect existing wealth' },
              { value: 'income', label: '💵 Income Generation', desc: 'Regular dividend/interest income' },
              { value: 'retirement', label: '🏖️ Retirement Planning', desc: 'Building retirement fund' }
            ].map((goal) => (
              <label key={goal.value} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="investmentGoal"
                  value={goal.value}
                  checked={formData.investmentGoal === goal.value}
                  onChange={(e) => handleInputChange('investmentGoal', e.target.value)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">{goal.label}</div>
                  <div className="text-sm text-gray-500">{goal.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Risk Tolerance</label>
          <div className="space-y-2">
            {[
              { value: 'conservative', label: '🛡️ Conservative', desc: 'Prefer stable, low-risk investments' },
              { value: 'moderate', label: '⚖️ Moderate', desc: 'Balanced approach to risk and return' },
              { value: 'aggressive', label: '🚀 Aggressive', desc: 'Comfortable with high-risk, high-reward' }
            ].map((risk) => (
              <label key={risk.value} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="riskTolerance"
                  value={risk.value}
                  checked={formData.riskTolerance === risk.value}
                  onChange={(e) => handleInputChange('riskTolerance', e.target.value)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">{risk.label}</div>
                  <div className="text-sm text-gray-500">{risk.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
        
        <button
          onClick={() => setCurrentStep(3)}
          disabled={!formData.investmentGoal || !formData.riskTolerance}
          className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Take Knowledge Quiz
        </button>
      </div>
    </div>
  );

  const renderQuiz = () => {
    const question = quizQuestions[currentQuestion];
    
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="text-4xl mb-4">🧠</div>
          <h2 className="text-3xl font-bold text-gray-900">Knowledge Quiz</h2>
          <p className="text-gray-600">Test your investment knowledge and earn your first badge!</p>
          <div className="mt-4">
            <div className="text-sm text-gray-500">Question {currentQuestion + 1} of {quizQuestions.length}</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
        
        <div className="max-w-2xl mx-auto">
          <div className="bg-white p-6 rounded-xl shadow-lg border">
            <h3 className="text-xl font-semibold mb-4">{question.question}</h3>
            
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={showExplanation}
                  className={`w-full p-4 text-left border rounded-lg transition-colors ${
                    selectedAnswer === index
                      ? showExplanation
                        ? index === question.correctAnswer
                          ? 'border-green-500 bg-green-50 text-green-800'
                          : 'border-red-500 bg-red-50 text-red-800'
                        : 'border-blue-500 bg-blue-50'
                      : showExplanation && index === question.correctAnswer
                        ? 'border-green-500 bg-green-50 text-green-800'
                        : 'border-gray-200 hover:border-gray-300'
                  } ${showExplanation ? 'cursor-default' : 'cursor-pointer hover:bg-gray-50'}`}
                >
                  <span className="font-medium">{String.fromCharCode(65 + index)}.</span> {option}
                </button>
              ))}
            </div>
            
            {showExplanation && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start space-x-2">
                  <div className="text-blue-600 text-xl">💡</div>
                  <div>
                    <div className="font-medium text-blue-800 mb-1">Explanation:</div>
                    <div className="text-blue-700">{question.explanation}</div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="mt-6 flex justify-center">
              {!showExplanation ? (
                <button
                  onClick={handleAnswerSubmit}
                  disabled={selectedAnswer === null}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  {currentQuestion < quizQuestions.length - 1 ? 'Next Question' : 'Complete Quiz'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCongratulations = () => (
    <div className="text-center space-y-6">
      <div className="text-6xl animate-bounce">🎉</div>
      <h1 className="text-4xl font-bold text-gray-900">Congratulations!</h1>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto">
        Welcome to ClarityOne, {formData.name}! You&apos;ve successfully completed the onboarding process.
      </p>
      
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl max-w-md mx-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Quiz Results</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span>Score:</span>
            <span className="font-bold text-blue-600">{score}/{quizQuestions.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Level:</span>
            <span className="font-bold text-purple-600">1</span>
          </div>
          <div className="flex justify-between items-center">
            <span>XP Earned:</span>
            <span className="font-bold text-green-600">{score * 100}</span>
          </div>
          {score >= 2 && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <span className="text-xl">🏆</span>
                <span className="font-medium text-yellow-800">Badge Earned: Knowledge Seeker</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-lg max-w-md mx-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule Your First Meeting</h3>
        <p className="text-gray-600 mb-4">Let&apos;s discuss your investment strategy with one of our wealth managers.</p>
        <div className="space-y-2">
          <button className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            📅 Tomorrow, 2:00 PM
          </button>
          <button className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            📅 Friday, 10:00 AM
          </button>
          <button className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            📅 Next Monday, 3:00 PM
          </button>
        </div>
        <button className="w-full mt-4 p-2 text-blue-600 hover:text-blue-800 transition-colors">
          Choose Different Time
        </button>
      </div>
      
      <button
        onClick={handleCompleteOnboarding}
        className="mt-8 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors font-medium"
      >
        Enter ClarityOne Dashboard
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-center">
            <div className="flex items-center space-x-4">
              {steps.map((step, index) => (
                <div key={step} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index <= currentStep
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {index + 1}
                  </div>
                  <span className={`ml-2 text-sm ${
                    index <= currentStep ? 'text-blue-600 font-medium' : 'text-gray-500'
                  }`}>
                    {step}
                  </span>
                  {index < steps.length - 1 && (
                    <div className={`w-8 h-0.5 ml-4 ${
                      index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto">
          {currentStep === 0 && renderWelcome()}
          {currentStep === 1 && renderPersonalInfo()}
          {currentStep === 2 && renderInvestmentProfile()}
          {currentStep === 3 && renderQuiz()}
          {currentStep === 4 && renderCongratulations()}
        </div>
      </div>
    </div>
  );
}