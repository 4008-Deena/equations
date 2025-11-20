import React from 'react';
import { 
  X, 
  BookOpen, 
  History, 
  Zap, 
  BarChart3, 
  LineChart,
  Copy,
  RefreshCw,
  Lightbulb,
  TrendingUp
} from 'lucide-react';
import { 
  EquationInfo, 
  SimilarEquation, 
  EquationHistory, 
  CitationFormat, 
  PlotConfig 
} from '../ProfessionalEquationBuilder';

interface AISidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: 'info' | 'citations' | 'history' | 'similar' | 'analysis' | 'plot';
  onTabChange: (tab: 'info' | 'citations' | 'history' | 'similar' | 'analysis' | 'plot') => void;
  currentEquationInfo: EquationInfo | null;
  citations: string[];
  loadingCitation: boolean;
  citationFormat: CitationFormat;
  onCitationFormatChange: (format: CitationFormat) => void;
  similarEquations: SimilarEquation[];
  loadingSimilar: boolean;
  equationAnalysis: string;
  loadingAnalysis: boolean;
  equationHistory: EquationHistory[];
  plotConfig: PlotConfig;
  onPlotConfigChange: (config: PlotConfig) => void;
  isPlotting: boolean;
  onRegeneratePlot: () => void;
  onUseSimilarEquation: (latex: string) => void;
}

const AISidebar: React.FC<AISidebarProps> = ({
  collapsed,
  onToggleCollapse,
  activeTab,
  onTabChange,
  currentEquationInfo,
  citations,
  loadingCitation,
  citationFormat,
  onCitationFormatChange,
  similarEquations,
  loadingSimilar,
  equationAnalysis,
  loadingAnalysis,
  equationHistory,
  plotConfig,
  onPlotConfigChange,
  isPlotting,
  onRegeneratePlot,
  onUseSimilarEquation,
}) => {
  if (collapsed) return null;

  return (
    <aside className="w-96 bg-white border-l border-slate-200 overflow-hidden flex flex-col">
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide flex items-center">
              <Zap className="w-4 h-4 mr-2 text-indigo-600" />
              AI Assistant
            </h2>
            <button
              onClick={onToggleCollapse}
              className="p-1 hover:bg-slate-100 rounded transition-colors"
            >
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>

          <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg overflow-x-auto">
            <button
              onClick={() => onTabChange('info')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'info'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lightbulb className="w-3 h-3 inline mr-1" />
              Info
            </button>
            <button
              onClick={() => onTabChange('citations')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'citations'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3 h-3 inline mr-1" />
              Citations
            </button>
            <button
              onClick={() => onTabChange('similar')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'similar'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3 h-3 inline mr-1" />
              Similar
            </button>
            <button
              onClick={() => onTabChange('analysis')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'analysis'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3 h-3 inline mr-1" />
              Analysis
            </button>
            <button
              onClick={() => onTabChange('plot')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'plot'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LineChart className="w-3 h-3 inline mr-1" />
              Plot
            </button>
            <button
              onClick={() => onTabChange('history')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'history'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3 h-3 inline mr-1" />
              History
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === 'info' && (
            <div className="p-4">
              {currentEquationInfo ? (
                <div className="space-y-4">
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-indigo-900 mb-2">
                      Equation Information
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-indigo-700">Name:</span>
                        <span className="text-indigo-900 font-medium">{currentEquationInfo.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-indigo-700">Field:</span>
                        <span className="text-indigo-900 font-medium capitalize">
                          {currentEquationInfo.field.replace('-', ' ')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-indigo-700">Complexity:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          currentEquationInfo.complexity === 'basic' 
                            ? 'bg-green-100 text-green-800'
                            : currentEquationInfo.complexity === 'intermediate'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {currentEquationInfo.complexity}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-2">Description</h4>
                    <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      {currentEquationInfo.description}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-2">Variables</h4>
                    <div className="flex flex-wrap gap-2">
                      {currentEquationInfo.variables.map((variable, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-sm font-mono"
                        >
                          {variable}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No equation information available</p>
                  <p className="text-sm mt-1">Enter an equation to get AI-generated insights</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'citations' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-700">Citations</h3>
                <select
                  value={citationFormat}
                  onChange={(e) => onCitationFormatChange(e.target.value as CitationFormat)}
                  className="text-xs border border-slate-300 rounded px-2 py-1 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="apa">APA</option>
                  <option value="ieee">IEEE</option>
                  <option value="harvard">Harvard</option>
                  <option value="mla">MLA</option>
                  <option value="chicago">Chicago</option>
                </select>
              </div>

              {loadingCitation ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin" />
                </div>
              ) : citations.length > 0 ? (
                <div className="space-y-3">
                  {citations.map((citation, index) => (
                    <div
                      key={index}
                      className="p-3 border border-slate-200 rounded-lg bg-slate-50 group hover:bg-white transition-colors"
                    >
                      <p className="text-sm text-slate-700 mb-2">{citation}</p>
                      <button
                        onClick={() => navigator.clipboard.writeText(citation)}
                        className="flex items-center text-xs text-slate-500 hover:text-indigo-600 transition-colors"
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copy citation
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No citations generated</p>
                  <p className="text-sm mt-1">Enter an equation to generate relevant citations</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'similar' && (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">
                Similar Equations
              </h3>

              {loadingSimilar ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin" />
                </div>
              ) : similarEquations.length > 0 ? (
                <div className="space-y-3">
                  {similarEquations.map((equation, index) => (
                    <div
                      key={index}
                      className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-slate-800">
                            {equation.name}
                          </h4>
                          <span className="text-xs text-slate-500 capitalize">
                            {equation.field.replace('-', ' ')}
                          </span>
                        </div>
                        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-medium">
                          {Math.round(equation.similarity * 100)}% match
                        </span>
                      </div>
                      <div className="text-sm text-slate-600 mb-2">
                        \({equation.latex}\)
                      </div>
                      <p className="text-xs text-slate-500 mb-3 line-clamp-2">
                        {equation.description}
                      </p>
                      <button
                        onClick={() => onUseSimilarEquation(equation.latex)}
                        className="w-full text-xs bg-indigo-600 text-white py-1.5 rounded hover:bg-indigo-700 transition-colors"
                      >
                        Use This Equation
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No similar equations found</p>
                  <p className="text-sm mt-1">Enter an equation to find similar ones</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">
                AI Analysis
              </h3>

              {loadingAnalysis ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin" />
                </div>
              ) : equationAnalysis ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">
                    {equationAnalysis}
                  </p>
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No analysis available</p>
                  <p className="text-sm mt-1">Enter an equation to get AI analysis</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'plot' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-700">Plot Settings</h3>
                <button
                  onClick={onRegeneratePlot}
                  disabled={isPlotting}
                  className="flex items-center text-xs text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Regenerate
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-700 block mb-2">
                    Plot Type
                  </label>
                  <select
                    value={plotConfig.type}
                    onChange={(e) => onPlotConfigChange({
                      ...plotConfig,
                      type: e.target.value as PlotConfig['type']
                    })}
                    className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="2d">2D Plot</option>
                    <option value="3d">3D Plot</option>
                    <option value="polar">Polar Plot</option>
                    <option value="parametric">Parametric Plot</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-700 block mb-2">
                      X Min
                    </label>
                    <input
                      type="number"
                      value={plotConfig.xMin}
                      onChange={(e) => onPlotConfigChange({
                        ...plotConfig,
                        xMin: Number(e.target.value)
                      })}
                      className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-700 block mb-2">
                      X Max
                    </label>
                    <input
                      type="number"
                      value={plotConfig.xMax}
                      onChange={(e) => onPlotConfigChange({
                        ...plotConfig,
                        xMax: Number(e.target.value)
                      })}
                      className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                {plotConfig.type === '2d' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-700 block mb-2">
                        Y Min
                      </label>
                      <input
                        type="number"
                        value={plotConfig.yMin}
                        onChange={(e) => onPlotConfigChange({
                          ...plotConfig,
                          yMin: Number(e.target.value)
                        })}
                        className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-700 block mb-2">
                        Y Max
                      </label>
                      <input
                        type="number"
                        value={plotConfig.yMax}
                        onChange={(e) => onPlotConfigChange({
                          ...plotConfig,
                          yMax: Number(e.target.value)
                        })}
                        className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-slate-700 block mb-2">
                    Step Size
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={plotConfig.step}
                    onChange={(e) => onPlotConfigChange({
                      ...plotConfig,
                      step: Number(e.target.value)
                    })}
                    className="w-full text-sm border border-slate-300 rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={plotConfig.showGrid}
                      onChange={(e) => onPlotConfigChange({
                        ...plotConfig,
                        showGrid: e.target.checked
                      })}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs font-medium text-slate-700 ml-2">
                      Show Grid
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={plotConfig.showLegend}
                      onChange={(e) => onPlotConfigChange({
                        ...plotConfig,
                        showLegend: e.target.checked
                      })}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs font-medium text-slate-700 ml-2">
                      Show Legend
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">
                Equation History
              </h3>

              {equationHistory.length > 0 ? (
                <div className="space-y-3">
                  {equationHistory.slice().reverse().map((entry, index) => {
                    // Safely handle timestamp conversion
                    const getFormattedTime = () => {
                      try {
                        if (!entry.timestamp) return 'Unknown time';
                        
                        // Check if it's a Firestore Timestamp
                        if (entry.timestamp && typeof entry.timestamp.toDate === 'function') {
                          return entry.timestamp.toDate().toLocaleTimeString();
                        }
                        
                        // Check if it's a Date object
                        if (entry.timestamp instanceof Date) {
                          return entry.timestamp.toLocaleTimeString();
                        }
                        
                        // If it's a string, try to parse it
                        if (typeof entry.timestamp === 'string') {
                          return new Date(entry.timestamp).toLocaleTimeString();
                        }
                        
                        return 'Invalid time';
                      } catch (error) {
                        console.error('Error formatting timestamp:', error);
                        return 'Error';
                      }
                    };

                    return (
                      <button
                        key={index}
                        onClick={() => onUseSimilarEquation(entry.equation)}
                        className="w-full p-3 text-left border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="text-sm mb-2 overflow-x-auto">
                          \({entry.equation}\)
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>{getFormattedTime()}</span>
                          <span>{entry.citations?.length || 0} citations</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No history available</p>
                  <p className="text-sm mt-1">Your equation history will appear here</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default AISidebar;