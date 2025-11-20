import React from 'react';
import { X, Upload, AlertCircle } from 'lucide-react';
import { Field } from '../ProfessionalEquationBuilder';

interface PublishModalProps {
  show: boolean;
  onClose: () => void;
  currentEquation: string;
  equationName: string;
  onEquationNameChange: (name: string) => void;
  equationDescription: string;
  onEquationDescriptionChange: (description: string) => void;
  selectedField: Field;
  isPublishing: boolean;
  publishError: string | null;
  onPublish: () => void;
}

const PublishModal: React.FC<PublishModalProps> = ({
  show,
  onClose,
  currentEquation,
  equationName,
  onEquationNameChange,
  equationDescription,
  onEquationDescriptionChange,
  selectedField,
  isPublishing,
  publishError,
  onPublish,
}) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 flex items-center">
            <Upload className="w-5 h-5 mr-2 text-purple-600" />
            Publish Equation
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {publishError && (
            <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              <p className="text-sm text-red-600">{publishError}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Equation Name *
            </label>
            <input
              type="text"
              value={equationName}
              onChange={(e) => onEquationNameChange(e.target.value)}
              placeholder="e.g., Pythagorean Theorem"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
            <textarea
              value={equationDescription}
              onChange={(e) => onEquationDescriptionChange(e.target.value)}
              placeholder="Describe your equation..."
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Field
            </label>
            <div className="px-3 py-2 bg-slate-100 rounded-lg text-sm text-slate-600 capitalize">
              {selectedField.replace('-', ' ')}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Preview
            </label>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-center text-lg">
                {currentEquation ? (
                  <span>\({currentEquation}\)</span>
                ) : (
                  <span className="text-slate-400">No equation entered</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-200">
          <button
            onClick={onClose}
            disabled={isPublishing}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onPublish}
            disabled={isPublishing || !equationName.trim() || !currentEquation.trim()}
            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPublishing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Publishing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Publish to Gallery
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PublishModal;