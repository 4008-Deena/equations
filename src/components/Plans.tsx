// src/components/Plans.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Star, X } from 'lucide-react';

interface Plan {
  name: string;
  description: string;
  priceMonthly: number;
  dailyLimit: string;
  notes: string;
  isPopular?: boolean;
}

const plans: Plan[] = [
  {
    name: 'Free',
    description: 'Basic access to get started with our equation solver.',
    priceMonthly: 0,
    dailyLimit: '5 equations/day',
    notes: 'No payment required',
  },
  {
    name: 'Beginner',
    description: 'Ideal for students and basic equation needs.',
    priceMonthly: 1499,
    dailyLimit: '20 equations/day',
    notes: 'Available for month & year',
  },
  {
    name: 'Intermediate',
    description: 'Perfect for researchers and advanced problem-solvers.',
    priceMonthly: 3499,
    isPopular: true,
    dailyLimit: '50 equations/day',
    notes: 'Available for month & year',
  },
  {
    name: 'Advanced',
    description: 'Comprehensive tools for professionals and complex systems.',
    priceMonthly: 5499,
    dailyLimit: 'Unlimited equations/day',
    notes: 'Available for month & year',
  },
];

const Plans: React.FC = () => {
  const [isYearly, setIsYearly] = useState(false);
  const navigate = useNavigate();

  const handleSubscribe = (plan: Plan) => {
    if (plan.priceMonthly === 0) {
      navigate('/equation-builder');
    } else {
      // TODO: Implement subscription logic (e.g., open modal, redirect to payment)
      console.log(`Subscribe to ${plan.name} plan`);
    }
  };

  const getPriceDisplay = (priceMonthly: number) => {
    if (!isYearly) {
      return `₹${priceMonthly}`;
    } else {
      const annualDiscounted = Math.round(priceMonthly * 12 * 0.7);
      return `₹${annualDiscounted}`;
    }
  };

  const getBillingLabel = () => {
    return isYearly ? '/year' : '/month';
  };

  const getBillingText = () => {
    if (isYearly) {
      return ' (billed annually)';
    }
    return '';
  };

  const getButtonText = (priceMonthly: number) => {
    return priceMonthly === 0 ? 'Start Free' : 'Subscribe Now';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Flexible Plans for Every Need
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Choose the perfect plan to boost your productivity and conquer any mathematical challenge.
          </p>
          <div className="flex justify-center">
            <button
              onClick={() => setIsYearly(false)}
              className={`px-6 py-2 rounded-l-md font-medium transition-colors ${
                !isYearly
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`px-6 py-2 rounded-r-md font-medium transition-colors ${
                isYearly
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Yearly
              <span className="ml-1 text-sm">(Save up to 30%)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white rounded-lg shadow-md p-6 transition-all ${
                plan.isPopular ? 'ring-2 ring-orange-500' : 'ring-1 ring-gray-200'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
                  <Star className="w-3 h-3 mr-1 fill-current" />
                  Most Popular
                </div>
              )}
              <h2 className="text-2xl font-semibold text-gray-900 text-center mb-2">
                {plan.name}
              </h2>
              <p className="text-gray-600 text-center mb-6">{plan.description}</p>
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-gray-900">
                  {getPriceDisplay(plan.priceMonthly)}
                </div>
                <div className="text-lg text-gray-600">
                  {getBillingLabel()}{getBillingText()}
                </div>
              </div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 text-center">Daily Limit</h3>
                <p className="text-xl text-gray-700 text-center">{plan.dailyLimit}</p>
              </div>
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 text-center">Billing Options</h3>
                <p className="text-gray-600 text-center">{plan.notes}</p>
                {plan.priceMonthly > 0 && isYearly && (
                  <p className="text-sm text-green-600 mt-1 text-center">30% discount applied</p>
                )}
              </div>
              <button 
                onClick={() => handleSubscribe(plan)}
                className="w-full bg-indigo-600 text-white py-3 rounded-md font-medium hover:bg-indigo-700 transition-colors"
              >
                {getButtonText(plan.priceMonthly)}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Plans;