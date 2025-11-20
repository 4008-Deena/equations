import React, { useEffect } from 'react';
import { ChevronRight, X, Grid, Sliders, Lightbulb, Search } from 'lucide-react';
import { Field } from '../ProfessionalEquationBuilder';
import { symbolCategories, equationTemplates, basicShortcuts, matrixTemplates, advancedOperations } from '../ProfessionalEquationBuilder';

interface ToolsSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: 'symbols' | 'templates' | 'shortcuts' | 'matrices' | 'operations';
  onTabChange: (tab: 'symbols' | 'templates' | 'shortcuts' | 'matrices' | 'operations') => void;
  selectedField: Field;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onInsertSymbol: (symbol: string) => void;
  onLoadTemplate: (template: string) => void;
  onInsertMatrix: (template: string) => void;
  onInsertOperation: (operation: string) => void;
}

const ToolsSidebar: React.FC<ToolsSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  activeTab,
  onTabChange,
  selectedField,
  searchQuery,
  onSearchChange,
  onInsertSymbol,
  onLoadTemplate,
  onInsertMatrix,
  onInsertOperation,
}) => {
  const filteredShortcuts = Object.entries(basicShortcuts).filter(([key, value]) =>
    key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    value.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    // Trigger MathJax typesetting after render to ensure LaTeX symbols render correctly on initial load and tab changes
    const timer = setTimeout(() => {
      if (window.MathJax) {
        window.MathJax.typesetPromise().catch(err => console.error('MathJax typesetting error:', err));
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [activeTab]);

  if (collapsed) return null;

  return (
    <aside className="w-96 bg-white border-r border-slate-200 overflow-hidden flex flex-col">
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Tools</h2>
            <button
              onClick={onToggleCollapse}
              className="p-1 hover:bg-slate-100 rounded transition-colors"
            >
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>

          <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg overflow-x-auto">
            <button
              onClick={() => onTabChange('symbols')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'symbols'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Symbols
            </button>
            <button
              onClick={() => onTabChange('templates')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'templates'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Templates
            </button>
            <button
              onClick={() => onTabChange('shortcuts')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'shortcuts'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shortcuts
            </button>
            <button
              onClick={() => onTabChange('matrices')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'matrices'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid className="w-3 h-3 inline mr-1" />
              Matrices
            </button>
            <button
              onClick={() => onTabChange('operations')}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                activeTab === 'operations'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sliders className="w-3 h-3 inline mr-1" />
              Operations
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === 'symbols' && (
            <div className="p-4 space-y-4">
              {Object.entries(symbolCategories).map(([category, symbols]) => (
                <div key={category}>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 tracking-wide flex items-center">
                    <ChevronRight className="w-3 h-3 mr-1" />
                    {category}
                  </h3>
                  <div className="grid grid-cols-5 gap-2">
                    {symbols.map((symbol, idx) => (
                      <button
                        key={idx}
                        onClick={() => onInsertSymbol(symbol)}
                        className="p-2 border border-slate-200 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all text-center hover:scale-105"
                        title={symbol}
                      >
                        <span className="text-sm">\( {symbol} \)</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-slate-200 bg-white">
                <h3 className="text-sm font-semibold text-slate-700 capitalize">
                  {selectedField.replace('-', ' ')} Templates
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {Object.keys(equationTemplates[selectedField] || {}).length} templates available
                </p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {Object.entries(equationTemplates[selectedField] || {}).map(([name, latex]) => {
                  const displayLatex = latex.length > 60 
                    ? latex.substring(0, 57) + '...' 
                    : latex;
                  const isLongEquation = latex.length > 60;
                  
                  return (
                    <button
                      key={name}
                      onClick={() => onLoadTemplate(latex)}
                      className="w-full p-3 text-left border border-slate-200 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all group"
                      title={isLongEquation ? `Click to load: ${latex}` : name}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-sm font-medium text-slate-800 flex-1">{name}</div>
                        {isLongEquation && (
                          <div className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded ml-2">
                            Long
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 font-mono bg-slate-50 p-2 rounded border border-slate-200 overflow-hidden">
                        $\\({displayLatex}\\)$
                      </div>
                      {isLongEquation && (
                        <div className="text-xs text-slate-500 mt-2 flex items-center">
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Click to load full equation
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div className="p-4">
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search shortcuts..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="mb-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                <h4 className="text-xs font-semibold text-indigo-900 mb-2 flex items-center">
                  <Lightbulb className="w-3 h-3 mr-1" />
                  How to Use Shortcuts
                </h4>
                <ul className="text-xs text-indigo-800 space-y-1">
                  <li>• Type shortcut + SPACE to expand</li>
                  <li>• Example: <code className="bg-white px-1 rounded">x2 </code> → x², <code className="bg-white px-1 rounded">62 </code> → 6²</li>
                  <li>• Ctrl+B → Bold, Ctrl+I → Italic, Ctrl+/ → Fraction, Ctrl+M → Matrix, Ctrl+P → Plot</li>
                  <li>• Use @ for Greek letters: <code className="bg-white px-1 rounded">@a </code> → α, <code className="bg-white px-1 rounded">@G </code> → Γ</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  {filteredShortcuts.length} Shortcuts Available
                </h3>
                {filteredShortcuts.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-200 transition-all"
                  >
                    <code className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">
                      {key}
                    </code>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <div className="text-sm flex-1 text-right">
                      \( {value} \)
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'matrices' && (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-slate-200 bg-white">
                <h3 className="text-sm font-semibold text-slate-700 flex items-center">
                  <Grid className="w-4 h-4 mr-2" />
                  Matrix Templates
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {Object.keys(matrixTemplates).length} matrix templates
                </p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {Object.entries(matrixTemplates).map(([name, template]) => {
                  const displayTemplate = template.length > 80 
                    ? template.substring(0, 77) + '...' 
                    : template;
                  const isLongMatrix = template.length > 80;
                  
                  return (
                    <button
                      key={name}
                      onClick={() => onInsertMatrix(template)}
                      className="w-full p-3 text-left border border-slate-200 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all group"
                      title={isLongMatrix ? `Click to insert: ${template}` : name}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-sm font-medium text-slate-800 flex-1 flex items-center">
                          <Grid className="w-3 h-3 mr-2 flex-shrink-0" />
                          {name}
                        </div>
                        {isLongMatrix && (
                          <div className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded ml-2">
                            Large
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 font-mono bg-slate-50 p-2 rounded border border-slate-200 overflow-hidden">
                        $\\({displayTemplate}\\)$
                      </div>
                      {isLongMatrix && (
                        <div className="text-xs text-slate-500 mt-2 flex items-center">
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Click to insert full matrix
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'operations' && (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-slate-200 bg-white">
                <h3 className="text-sm font-semibold text-slate-700 flex items-center">
                  <Sliders className="w-4 h-4 mr-2" />
                  Advanced Operations
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {Object.keys(advancedOperations).length} operations available
                </p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {Object.entries(advancedOperations).map(([name, operation]) => {
                  const displayOperation = operation.length > 100 
                    ? operation.substring(0, 97) + '...' 
                    : operation;
                  const isLongOperation = operation.length > 100;
                  
                  return (
                    <button
                      key={name}
                      onClick={() => onInsertOperation(operation)}
                      className="w-full p-3 text-left border border-slate-200 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all group"
                      title={isLongOperation ? `Click to insert: ${operation}` : name}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-sm font-medium text-slate-800 flex-1 flex items-center">
                          <Sliders className="w-3 h-3 mr-2 flex-shrink-0" />
                          {name}
                        </div>
                        {isLongOperation && (
                          <div className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded ml-2">
                            Complex
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 font-mono bg-slate-50 p-2 rounded border border-slate-200 overflow-hidden">
                        $\\({displayOperation}\\)$
                      </div>
                      {isLongOperation && (
                        <div className="text-xs text-slate-500 mt-2 flex items-center">
                          <Lightbulb className="w-3 h-3 mr-1" />
                          Click to insert full operation
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default ToolsSidebar;