import React from 'react';
import { Sparkles, Grid, LogIn } from 'lucide-react';
import { Field } from '../ProfessionalEquationBuilder';

interface EquationHeaderProps {
  selectedField: Field;
  onFieldChange: (field: Field) => void;
  onLogout: () => void;
  onNavigateToGallery: () => void;
  onNavigateToPlans: () => void;
}

const EquationHeader: React.FC<EquationHeaderProps> = ({
  selectedField,
  onFieldChange,
  onLogout,
  onNavigateToGallery,
  onNavigateToPlans,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 shadow-sm z-10">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-indigo-600" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Equation Studio Pro
            </h1>
          </div>
          <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full font-medium">
            AI-Powered
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onNavigateToPlans}
            className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium"
            title="View subscription plans"
          >
            Plans
          </button>
          <button
            onClick={onNavigateToGallery}
            className="flex items-center px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
            title="View published equations"
          >
            <Grid className="w-4 h-4 mr-2" />
            Gallery
          </button>

          <select
            value={selectedField}
            onChange={(e) => onFieldChange(e.target.value as Field)}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all"
          >
            <option value="mathematics">Mathematics</option>
            <option value="physics">Physics</option>
            <option value="chemistry">Chemistry</option>
            <option value="biology">Biology</option>
            <option value="ml">Machine Learning</option>
            <option value="engineering">Engineering</option>
            <option value="economics">Economics</option>
            <option value="statistics">Statistics</option>
            <option value="computer-science">Computer Science</option>
            <option value="quantum">Quantum Physics</option>
            <option value="astronomy">Astronomy</option>
            <option value="finance">Finance</option>
          </select>

          <button
            onClick={onLogout}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
            title="Log out and switch account"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Log Out
          </button>
        </div>
      </div>
    </header>
  );
};

export default EquationHeader;