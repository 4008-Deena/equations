import React, { RefObject } from 'react';
import { 
  Code, 
  Sparkles, 
  Minimize2, 
  Maximize2, 
  Copy, 
  Download, 
  Share2, 
  Upload,
  LineChart,
  RefreshCcw,
  RotateCcw
} from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { ExportFormat, PlotConfig } from '../ProfessionalEquationBuilder';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface EquationEditorProps {
  latexInput: string;
  onLatexChange: (value: string) => void;
  currentEquation: string;
  textareaRef: RefObject<HTMLTextAreaElement>;
  previewRef: RefObject<HTMLDivElement>;
  previewExpanded: boolean;
  onPreviewExpandedChange: (expanded: boolean) => void;
  activePreviewTab: 'equation' | 'plot';
  onPreviewTabChange: (tab: 'equation' | 'plot') => void;
  plotData: any;
  isPlotting: boolean;
  plotError: string;
  plotConfig: PlotConfig;
  onPlotConfigChange: (config: PlotConfig) => void;
  onRegeneratePlot: () => void;
  onClearEquation: () => void;
  onCopyToClipboard: (format: ExportFormat) => void;
  onDownloadEquation: (format: ExportFormat) => void;
  onExportAsImage: () => void;
  onShare: () => void;
  onShowPublishModal: () => void;
  copiedFormat: ExportFormat | '';
  copiedLink: boolean;
  isExportingImage: boolean;
}

const EquationEditor: React.FC<EquationEditorProps> = ({
  latexInput,
  onLatexChange,
  currentEquation,
  textareaRef,
  previewRef,
  previewExpanded,
  onPreviewExpandedChange,
  activePreviewTab,
  onPreviewTabChange,
  plotData,
  isPlotting,
  plotError,
  plotConfig,
  onPlotConfigChange,
  onRegeneratePlot,
  onClearEquation,
  onCopyToClipboard,
  onDownloadEquation,
  onExportAsImage,
  onShare,
  onShowPublishModal,
  copiedFormat,
  copiedLink,
  isExportingImage,
}) => {
  const plotOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: plotConfig.showLegend,
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `Plot of ${currentEquation}`,
      },
    },
    scales: {
      x: {
        type: 'linear' as const,
        display: true,
        title: {
          display: true,
          text: 'x',
        },
        grid: {
          display: plotConfig.showGrid,
        },
        min: plotConfig.xMin,
        max: plotConfig.xMax,
      },
      y: {
        type: 'linear' as const,
        display: true,
        title: {
          display: true,
          text: 'f(x)',
        },
        grid: {
          display: plotConfig.showGrid,
        },
        min: plotConfig.yMin,
        max: plotConfig.yMax,
      },
    },
  };

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden p-6 space-y-4">
        <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center">
              <Code className="w-4 h-4 mr-2" />
              LaTeX Input
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-500">{latexInput.length} characters</span>
            </div>
          </div>
          <textarea
            ref={textareaRef}
            value={latexInput}
            onChange={(e) => onLatexChange(e.target.value)}
            placeholder="Type your equation... (Try: x2 + space, 62 + space, {, Ctrl+B, Ctrl+M, Ctrl+P)"
            className="w-full p-4 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-inset"
            rows={6}
            style={{ minHeight: '150px', maxHeight: '300px' }}
          />
        </div>

        <div className="flex-1 bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center">
                <Sparkles className="w-4 h-4 mr-2" />
                Live Preview
              </h3>
              <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => onPreviewTabChange('equation')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                    activePreviewTab === 'equation'
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Equation
                </button>
                <button
                  onClick={() => onPreviewTabChange('plot')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                    activePreviewTab === 'plot'
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Plot
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onPreviewExpandedChange(!previewExpanded)}
                className="p-1 hover:bg-slate-200 rounded transition-colors"
                title={previewExpanded ? 'Minimize' : 'Maximize'}
              >
                {previewExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          <div
            className="flex-1 flex items-center justify-center p-8 overflow-auto bg-slate-50"
            style={{ minHeight: '400px' }}
          >
            {activePreviewTab === 'equation' ? (
              <div
                ref={previewRef}
                className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 w-full max-w-4xl overflow-x-auto"
                style={{
                  fontSize: previewExpanded ? '2rem' : '1.5rem',
                }}
                dangerouslySetInnerHTML={{ __html: `\\[${currentEquation}\\]` }}
              />
            ) : (
              <div className="w-full h-full max-w-4xl">
                {isPlotting ? (
                  <div className="flex items-center justify-center h-full">
                    <RefreshCcw className="w-8 h-8 text-indigo-600 animate-spin" />
                    <span className="ml-2 text-slate-600">Generating plot...</span>
                  </div>
                ) : plotError ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <LineChart className="w-12 h-12 mb-2 opacity-50" />
                    <p className="text-sm text-center">{plotError}</p>
                    <button
                      onClick={onRegeneratePlot}
                      className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                    >
                      Try Again
                    </button>
                  </div>
                ) : plotData ? (
                  <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200 h-full">
                    <div className="h-96">
                      <Line data={plotData} options={plotOptions} />
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs">
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={plotConfig.showGrid}
                            onChange={(e) => onPlotConfigChange({...plotConfig, showGrid: e.target.checked})}
                            className="rounded"
                          />
                          <span>Show Grid</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={plotConfig.showLegend}
                            onChange={(e) => onPlotConfigChange({...plotConfig, showLegend: e.target.checked})}
                            className="rounded"
                          />
                          <span>Show Legend</span>
                        </label>
                      </div>
                      <button
                        onClick={onRegeneratePlot}
                        className="flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm"
                      >
                        <RefreshCcw className="w-3 h-3 mr-1" />
                        Refresh
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <LineChart className="w-12 h-12 mb-2 opacity-50" />
                    <p className="text-sm">Enter an equation to generate a plot</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-slate-700">Copy:</span>
              {(['latex', 'html', 'plain', 'word'] as ExportFormat[]).map((format) => (
                <button
                  key={format}
                  onClick={() => onCopyToClipboard(format)}
                  disabled={!currentEquation}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-all ${
                    copiedFormat === format
                      ? 'bg-green-100 text-green-700 border-green-300'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  } border disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {copiedFormat === format ? (
                    <span className="flex items-center">✓ Copied</span>
                  ) : (
                    <span className="flex items-center">
                      <Copy className="w-3 h-3 mr-1" />
                      {format.toUpperCase()}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-slate-700">Export:</span>
              {(['latex', 'html'] as ExportFormat[]).map((format) => (
                <button
                  key={format}
                  onClick={() => onDownloadEquation(format)}
                  disabled={!currentEquation}
                  className="px-3 py-1.5 text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg transition-all border border-indigo-200 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-3 h-3 mr-1" />
                  {format.toUpperCase()}
                </button>
              ))}
              
             
              
              <button
                onClick={onShare}
                disabled={!currentEquation}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all ${
                  copiedLink
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : 'bg-blue-100 hover:bg-blue-200 text-blue-700 border-blue-200'
                } border flex items-center disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {copiedLink ? (
                  <span className="flex items-center">✓ Link Copied</span>
                ) : (
                  <span className="flex items-center">
                    <Share2 className="w-3 h-3 mr-1" />
                    Share
                  </span>
                )}
              </button>
              <button
                onClick={onShowPublishModal}
                disabled={!currentEquation}
                className="px-3 py-1.5 text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-lg transition-all border border-transparent flex items-center disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Upload className="w-3 h-3 mr-1" />
                Publish
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default EquationEditor;