import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  increment,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { ArrowLeft, Heart, Copy, Search, Sparkles, Filter, TrendingUp, Clock, Award } from 'lucide-react';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

interface PublishedEquation {
  id: string;
  latex: string;
  name: string;
  description: string;
  field: string;
  userId: string;
  username: string;
  userEmail: string;
  timestamp: any;
  upvotes: number;
  upvotedBy: string[];
  views: number;
  tags: string[];
}

const EquationGallery: React.FC = () => {
  const navigate = useNavigate();
  const [equations, setEquations] = useState<PublishedEquation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedField, setSelectedField] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'trending'>('recent');
  const [copiedId, setCopiedId] = useState<string>('');

  useEffect(() => {
    const q = query(collection(db, 'publicEquations'), orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eqs: PublishedEquation[] = [];
      snapshot.forEach((doc) => {
        eqs.push({ id: doc.id, ...doc.data() } as PublishedEquation);
      });
      setEquations(eqs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleUpvote = async (equationId: string, upvotedBy: string[]) => {
    if (!auth.currentUser) return;
    const equationRef = doc(db, 'publicEquations', equationId);
    const hasUpvoted = upvotedBy.includes(auth.currentUser.uid);

    try {
      if (hasUpvoted) {
        await updateDoc(equationRef, {
          upvotes: increment(-1),
          upvotedBy: arrayRemove(auth.currentUser.uid),
        });
      } else {
        await updateDoc(equationRef, {
          upvotes: increment(1),
          upvotedBy: arrayUnion(auth.currentUser.uid),
        });
      }
    } catch (error) {
      console.error('Error upvoting:', error);
    }
  };

  const handleCopyLatex = (latex: string, id: string) => {
    navigator.clipboard.writeText(latex);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const handleUseEquation = (latex: string) => {
    navigate(`/?equation=${encodeURIComponent(latex)}`);
  };

  const sanitizeLatex = (latex: string) => {
    return latex.replace(/^\s+|\s+$/g, '').replace(/\r?\n|\r/g, ' ');
  };

  const getFieldColor = (field: string) => {
    const colors: Record<string, string> = {
      mathematics: 'bg-blue-100 text-blue-700 border-blue-200',
      physics: 'bg-purple-100 text-purple-700 border-purple-200',
      chemistry: 'bg-green-100 text-green-700 border-green-200',
      biology: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      ml: 'bg-pink-100 text-pink-700 border-pink-200',
      engineering: 'bg-orange-100 text-orange-700 border-orange-200',
      economics: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      statistics: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    };
    return colors[field] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getFieldLabel = (field: string) => {
    const labels: Record<string, string> = {
      ml: 'Machine Learning',
    };
    return labels[field] || field.charAt(0).toUpperCase() + field.slice(1);
  };

  const filteredEquations = equations
    .filter((eq) => {
      const matchesSearch =
        eq.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.latex?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.field?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesField = selectedField === 'all' || eq.field === selectedField;
      return matchesSearch && matchesField;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.upvotes - a.upvotes;
        case 'trending':
          return (b.upvotes + b.views) - (a.upvotes + a.views);
        case 'recent':
        default:
          return b.timestamp?.seconds - a.timestamp?.seconds;
      }
    });

  const getSortIcon = () => {
    switch (sortBy) {
      case 'popular':
        return <Award className="w-4 h-4" />;
      case 'trending':
        return <TrendingUp className="w-4 h-4" />;
      case 'recent':
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-20 shadow-sm">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="p-2.5 rounded-xl hover:bg-slate-100 transition-all duration-200 hover:scale-105"
                title="Back to Builder"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center">
                  <Sparkles className="w-7 h-7 mr-2 text-indigo-600" />
                  Equation Gallery
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                  Discover and share beautiful equations
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 text-sm font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-105"
            >
              + Create Equation
            </button>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="container mx-auto px-6 py-4">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-4 border border-indigo-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span className="text-sm font-semibold text-slate-700">
                  {equations.length} {equations.length === 1 ? 'Equation' : 'Equations'}
                </span>
              </div>
              <div className="h-4 w-px bg-slate-300"></div>
              <div className="flex items-center gap-2">
                {getSortIcon()}
                <span className="text-sm text-slate-600 capitalize">
                  Sorted by {sortBy}
                </span>
              </div>
            </div>
            {selectedField !== 'all' && (
              <div className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${getFieldColor(selectedField)}`}>
                {getFieldLabel(selectedField)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="container mx-auto px-6 pb-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, description, field, or LaTeX code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex gap-3">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <select
                  value={selectedField}
                  onChange={(e) => setSelectedField(e.target.value)}
                  className="pl-10 pr-8 py-3 border-2 border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white cursor-pointer hover:border-slate-300 transition-all"
                >
                  <option value="all">All Fields</option>
                  <option value="mathematics">Mathematics</option>
                  <option value="physics">Physics</option>
                  <option value="chemistry">Chemistry</option>
                  <option value="biology">Biology</option>
                  <option value="ml">Machine Learning</option>
                  <option value="engineering">Engineering</option>
                  <option value="economics">Economics</option>
                  <option value="statistics">Statistics</option>
                </select>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-4 py-3 border-2 border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white cursor-pointer hover:border-slate-300 transition-all"
              >
                <option value="recent">🕐 Recent</option>
                <option value="popular">🔥 Popular</option>
                <option value="trending">📈 Trending</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="container mx-auto px-6 pb-16">
        {loading ? (
          <div className="text-center py-20">
            <div className="relative inline-block">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-indigo-600"></div>
              <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-indigo-600 animate-pulse" />
            </div>
            <p className="text-slate-600 mt-6 font-medium">Loading equations...</p>
          </div>
        ) : filteredEquations.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-xl border border-slate-200">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 bg-indigo-100 rounded-full blur-2xl opacity-40"></div>
              <Sparkles className="w-20 h-20 text-slate-300 relative" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">
              {searchQuery || selectedField !== 'all' ? 'No equations found' : 'No equations yet'}
            </h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              {searchQuery || selectedField !== 'all' 
                ? 'Try adjusting your search or filters to find what you\'re looking for.'
                : 'Be the first to share an equation with the community!'}
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105"
            >
              Create First Equation
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredEquations.map((eq) => (
              <div
                key={eq.id}
                className="bg-white rounded-2xl shadow-md border border-slate-200 hover:shadow-2xl hover:border-indigo-200 transition-all duration-300 p-6 flex flex-col justify-between group hover:-translate-y-1"
              >
                {/* Field Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${getFieldColor(eq.field || 'mathematics')}`}>
                    {getFieldLabel(eq.field || 'mathematics')}
                  </span>
                </div>

                {/* Equation Display Container */}
                <div className="flex-1 mb-5 bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 rounded-xl p-5 border-2 border-slate-100 group-hover:border-indigo-200 min-h-[140px] flex items-center justify-center overflow-hidden transition-all duration-300">
                  <div className="w-full overflow-x-auto overflow-y-hidden custom-scrollbar">
                    <div className="inline-block min-w-full text-center">
                      <BlockMath
                        math={sanitizeLatex(eq.latex || '')}
                        renderError={(err) => (
                          <div className="text-red-500 text-xs p-3 bg-red-50 rounded-lg border border-red-200">
                            ⚠️ Error rendering equation
                          </div>
                        )}
                        errorColor={'#ef4444'}
                        throwOnError={false}
                      />
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div>
                  <h3 className="font-bold text-slate-900 text-lg mb-2 truncate group-hover:text-indigo-700 transition-colors">
                    {eq.name || 'Untitled Equation'}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-4 min-h-[40px] leading-relaxed">
                    {eq.description || 'No description provided'}
                  </p>

                  {/* Metadata */}
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                        {(eq.username || 'A').charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-700 truncate max-w-[100px]">
                        {eq.username || 'Anonymous'}
                      </span>
                    </div>
                    <span className="text-slate-400">
                      {new Date(eq.timestamp?.seconds * 1000).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => handleUpvote(eq.id, eq.upvotedBy || [])}
                      className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
                        eq.upvotedBy?.includes(auth.currentUser?.uid || '')
                          ? 'text-red-600 bg-red-100 border-2 border-red-200 shadow-sm'
                          : 'text-slate-600 bg-slate-100 border-2 border-slate-200 hover:text-red-600 hover:bg-red-50 hover:border-red-200'
                      }`}
                    >
                      <Heart 
                        className={`w-4 h-4 ${eq.upvotedBy?.includes(auth.currentUser?.uid || '') ? 'fill-current' : ''}`} 
                      />
                      <span>{eq.upvotes || 0}</span>
                    </button>

                    <button
                      onClick={() => handleCopyLatex(eq.latex, eq.id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border-2 border-indigo-200 hover:border-indigo-300 transition-all duration-200 font-semibold text-sm group/copy"
                      title="Copy LaTeX"
                    >
                      {copiedId === eq.id ? (
                        <>
                          <span className="text-green-600">✓</span>
                          <span className="text-green-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom Styles for KaTeX */}
      <style>{`
        .katex-display {
          margin: 0 !important;
          text-align: center !important;
        }
        
        .katex {
          font-size: 1.15em !important;
          color: #1e293b !important;
        }
        
        .katex .base {
          display: inline-block;
          max-width: 100%;
        }

        /* Custom scrollbar for equation containers */
        .custom-scrollbar::-webkit-scrollbar {
          height: 6px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to right, #818cf8, #a78bfa);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to right, #6366f1, #8b5cf6);
        }

        /* Smooth animations */
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .grid > div {
          animation: fadeIn 0.3s ease-out forwards;
        }

        .grid > div:nth-child(1) { animation-delay: 0.05s; }
        .grid > div:nth-child(2) { animation-delay: 0.1s; }
        .grid > div:nth-child(3) { animation-delay: 0.15s; }
        .grid > div:nth-child(4) { animation-delay: 0.2s; }
      `}</style>
    </div>
  );
};

export default EquationGallery;