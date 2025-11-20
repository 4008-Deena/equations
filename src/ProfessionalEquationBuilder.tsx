import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth, db } from './firebase';
import { signOut } from 'firebase/auth';
import { doc, setDoc, getDoc, onSnapshot, collection } from 'firebase/firestore';
import EquationHeader from './components/EquationHeader';
import EquationEditor from './components/EquationEditor';
import ToolsSidebar from './components/ToolsSidebar';
import AISidebar from './components/AISidebar';
import PublishModal from './components/PublishModal';
import { RotateCcw, Menu, Zap, X } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as math from 'mathjs';
import html2canvas from 'html2canvas';
// Types and interfaces
export type ExportFormat = 'latex' | 'word' | 'html' | 'plain';
export type Field = 'mathematics' | 'physics' | 'chemistry' | 'biology' | 'ml' | 'engineering' | 'economics' | 'statistics' | 'computer-science' | 'quantum' | 'astronomy' | 'finance';
export type CitationFormat = 'apa' | 'ieee' | 'harvard' | 'mla' | 'chicago';
export type PlotType = '2d' | '3d' | 'polar' | 'parametric';
export interface EquationHistory {
  equation: string;
  citations: string[];
  timestamp: Date;
  plotData?: any;
}
export interface EquationInfo {
  name: string;
  field: string;
  description: string;
  complexity: 'basic' | 'intermediate' | 'advanced';
  variables: string[];
}
export interface SimilarEquation {
  name: string;
  field: string;
  latex: string;
  description: string;
  similarity: number;
}
export interface PlotConfig {
  type: PlotType;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  step: number;
  showGrid: boolean;
  showLegend: boolean;
  color: string;
}
// Shared data - FULL CONTENT
export const basicShortcuts: Record<string, string> = {
  // Superscripts and subscripts
  'x2': 'x^2', 'x3': 'x^3', 'x4': 'x^4', 'x5': 'x^5', 'xn': 'x^n',
  'y2': 'y^2', 'y3': 'y^3', 'yn': 'y^n',
  'a2': 'a^2', 'b2': 'b^2', 'c2': 'c^2', 'd2': 'd^2',
  'e2': 'e^2', 'f2': 'f^2', 'g2': 'g^2', 'h2': 'h^2',
  'i2': 'i^2', 'j2': 'j^2', 'k2': 'k^2', 'l2': 'l^2',
  'm2': 'm^2', 'n2': 'n^2', 'o2': 'o^2', 'p2': 'p^2',
  'q2': 'q^2', 'r2': 'r^2', 's2': 's^2', 't2': 't^2',
  'u2': 'u^2', 'v2': 'v^2', 'w2': 'w^2', 'z2': 'z^2',
  // Fractions
  '//': '\\frac{}{}', '1/2': '\\frac{1}{2}', '1/3': '\\frac{1}{3}', '1/4': '\\frac{1}{4}',
  '2/3': '\\frac{2}{3}', '3/4': '\\frac{3}{4}', '1/5': '\\frac{1}{5}', '2/5': '\\frac{2}{5}',
  '3/5': '\\frac{3}{5}', '4/5': '\\frac{4}{5}', '1/8': '\\frac{1}{8}', '3/8': '\\frac{3}{8}',
  '5/8': '\\frac{5}{8}', '7/8': '\\frac{7}{8}',
  // Brackets and templates
  '^^': '^{}', '__': '_{}', '{{': '{ }', '((': '( )', '[[': '[ ]',
  '||': '| |', '<<': '\\langle \\rangle', '>>': '\\langle \\rangle',
  // Optimization
  'argmin': '\\argmin', 'argmax': '\\argmax', 'min': '\\min', 'max': '\\max',
  'sup': '\\sup', 'inf': '\\inf',
  // Roots
  'sqrt': '\\sqrt{}', 'cbrt': '\\sqrt[3]{}', 'nrt': '\\sqrt[]{}',
  // Calculus
  'int': '\\int', 'dint': '\\int_{}^{}', 'iint': '\\iint', 'iiint': '\\iiint',
  'oint': '\\oint', 'sum': '\\sum', 'prod': '\\prod', 'coprod': '\\coprod',
  'lim': '\\lim', 'limsup': '\\limsup', 'liminf': '\\liminf',
  'deriv': '\\frac{d}{dx}', 'pderiv': '\\frac{\\partial}{\\partial x}',
  'ddx': '\\frac{d}{dx}', 'ddy': '\\frac{d}{dy}', 'ddz': '\\frac{d}{dz}',
  'pdx': '\\frac{\\partial}{\\partial x}', 'pdy': '\\frac{\\partial}{\\partial y}', 'pdz': '\\frac{\\partial}{\\partial z}',
  // Trigonometry
  'sin': '\\sin', 'cos': '\\cos', 'tan': '\\tan', 'cot': '\\cot',
  'sec': '\\sec', 'csc': '\\csc', 'asin': '\\arcsin', 'acos': '\\arccos',
  'atan': '\\arctan', 'sinh': '\\sinh', 'cosh': '\\cosh',
  'tanh': '\\tanh', 'coth': '\\coth',
  // Logarithms and exponentials
  'log': '\\log', 'ln': '\\ln', 'lg': '\\lg', 'exp': '\\exp',
  'log10': '\\log_{10}', 'log2': '\\log_{2}',
  // Greek letters (lowercase)
  '@a': '\\alpha', '@b': '\\beta', '@g': '\\gamma', '@d': '\\delta',
  '@e': '\\epsilon', '@z': '\\zeta', '@h': '\\eta', '@t': '\\theta',
  '@i': '\\iota', '@k': '\\kappa', '@l': '\\lambda', '@m': '\\mu',
  '@n': '\\nu', '@x': '\\xi', '@p': '\\pi', '@r': '\\rho',
  '@s': '\\sigma', '@u': '\\tau', '@f': '\\phi', '@c': '\\chi',
  '@y': '\\psi', '@w': '\\omega', '@ve': '\\varepsilon', '@vt': '\\vartheta',
  '@vp': '\\varpi', '@vr': '\\varrho', '@vs': '\\varsigma', '@vf': '\\varphi',
  // Greek letters (uppercase)
  '@A': '\\Alpha', '@B': '\\Beta', '@G': '\\Gamma', '@D': '\\Delta',
  '@E': '\\Epsilon', '@Z': '\\Zeta', '@H': '\\Eta', '@T': '\\Theta',
  '@I': '\\Iota', '@K': '\\Kappa', '@L': '\\Lambda', '@M': '\\Mu',
  '@N': '\\Nu', '@X': '\\Xi', '@P': '\\Pi', '@R': '\\Rho',
  '@S': '\\Sigma', '@U': '\\Tau', '@F': '\\Phi', '@C': '\\Chi',
  '@Y': '\\Psi', '@W': '\\Omega',
  // Relations and operators
  '>=': '\\geq', '<=': '\\leq', '!=': '\\neq', '~=': '\\approx',
  '==': '\\equiv', 'prop': '\\propto', '+-': '\\pm', '-+': '\\mp',
  '::': '\\therefore', '.:': '\\because', '...': '\\ldots', '***': '\\cdots',
  'inf': '\\infty', 'aleph': '\\aleph', 'nabla': '\\nabla', 'del': '\\partial',
  // Set theory
  'in': '\\in', '!in': '\\notin', 'sub': '\\subset', 'sup': '\\supset',
  'sube': '\\subseteq', 'supe': '\\supseteq', 'cup': '\\cup', 'cap': '\\cap',
  'set': '\\setminus', 'empty': '\\emptyset', 'A': '\\forall', 'E': '\\exists',
  '!E': '\\nexists',
  // Number sets
  'RR': '\\mathbb{R}', 'NN': '\\mathbb{N}', 'ZZ': '\\mathbb{Z}', 'QQ': '\\mathbb{Q}',
  'CC': '\\mathbb{C}', 'PP': '\\mathbb{P}', 'HH': '\\mathbb{H}',
  // Logic
  'and': '\\land', 'or': '\\lor', 'not': '\\neg', '=>': '\\Rightarrow',
  '<=>': '\\Leftrightarrow', 'top': '\\top', 'bot': '\\bot',
  'vdash': '\\vdash', 'dashv': '\\dashv',
  // Arrows
  '->': '\\rightarrow', '<-': '\\leftarrow', '<->': '\\leftrightarrow',
  '=>': '\\Rightarrow', '<=': '\\Leftarrow', '<=>': '\\Leftrightarrow',
  '|->': '\\mapsto', 'up': '\\uparrow', 'down': '\\downarrow',
  'updown': '\\updownarrow',
  // Vector and matrix operations
  'vec': '\\vec{}', 'hat': '\\hat{}', 'bar': '\\bar{}', 'tilde': '\\tilde{}',
  'dot': '\\dot{}', 'ddot': '\\ddot{}', 'over': '\\overrightarrow{}',
  'under': '\\underrightarrow{}', 'norm': '\\|\\|', 'abs': '| |',
  'floor': '\\lfloor \\rfloor', 'ceil': '\\lceil \\rceil',
  'tr': '\\tr', 'rank': '\\rank',
  // Special functions
  'erf': '\\operatorname{erf}', 'erfc': '\\operatorname{erfc}',
  'Ai': '\\operatorname{Ai}', 'Bi': '\\operatorname{Bi}',
  'Li': '\\operatorname{Li}', 'Si': '\\operatorname{Si}', 'Ci': '\\operatorname{Ci}',
  'sinc': '\\operatorname{sinc}', 'rect': '\\operatorname{rect}',
  'tri': '\\operatorname{tri}', 'sgn': '\\sgn',
  // Physics and engineering
  'hbar': '\\hbar', 'planck': '\\hbar',
  'degree': '^{\\circ}', 'deg': '^{\\circ}', 'ang': '\\angle',
  'parallel': '\\parallel', 'perp': '\\perp',
  // Matrix templates
  'mat2': '\\begin{pmatrix} & \\\\ & \\end{pmatrix}',
  'mat3': '\\begin{pmatrix} & & \\\\ & & \\\\ & & \\end{pmatrix}',
  'pmat2': '\\begin{pmatrix} & \\\\ & \\end{pmatrix}',
  'vmat2': '\\begin{vmatrix} & \\\\ & \\end{vmatrix}',
  'cases': '\\begin{cases} & \\\\ & \\end{cases}',
  'array': '\\begin{array}{cc} & \\\\ & \\end{array}',
  // Spacing
  'space': '\\,', 'thinsp': '\\,', 'medsp': '\\:', 'thicksp': '\\;',
  'quad': '\\quad', 'qquad': '\\qquad', 'negsp': '\\!',
  // Advanced mathematics
  'fourier': '\\mathcal{F}', 'laplace': '\\mathcal{L}', 'ztrans': '\\mathcal{Z}',
  'dft': '\\mathcal{F}', 'fft': '\\mathcal{F}', 'conv': '\\ast',
  'corr': '\\star', 'autocorr': '\\star\\star', 'expect': '\\mathbb{E}',
  'variance': '\\mathbb{V}', 'probability': '\\mathbb{P}', 'distribution': '\\sim',
  'normal': '\\mathcal{N}', 'uniform': '\\mathcal{U}', 'poisson': '\\text{Poisson}',
  'binomial': '\\text{Bin}', 'gamma': '\\Gamma', 'beta': '\\mathrm{B}',
};
export const equationTemplates: Record<Field, Record<string, string>> = {
  mathematics: {
    'Quadratic Formula': 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
    'Pythagorean Theorem': 'a^2 + b^2 = c^2',
    'Binomial Theorem': '(a + b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k',
    'Difference of Squares': 'a^2 - b^2 = (a - b)(a + b)',
    'Sum of Cubes': 'a^3 + b^3 = (a + b)(a^2 - ab + b^2)',
    'Difference of Cubes': 'a^3 - b^3 = (a - b)(a^2 + ab + b^2)',
    'Arithmetic Sequence Sum': 'S_n = \\frac{n}{2}(a_1 + a_n)',
    'Geometric Sequence Sum': 'S_n = a_1 \\frac{1 - r^n}{1 - r}',
    'Law of Cosines': 'c^2 = a^2 + b^2 - 2ab\\cos(C)',
    'Law of Sines': '\\frac{a}{\\sin(A)} = \\frac{b}{\\sin(B)} = \\frac{c}{\\sin(C)}',
 
    // Calculus
    'Derivative Definition': 'f\'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}',
    'Integral Definition': '\\int_a^b f(x)\\,dx = \\lim_{n\\to\\infty} \\sum_{i=1}^{n} f(x_i^*)\\Delta x',
    'Product Rule': '(fg)\' = f\'g + fg\'',
    'Quotient Rule': '\\left(\\frac{f}{g}\\right)\' = \\frac{f\'g - fg\'}{g^2}',
    'Chain Rule': '\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}',
    'Integration by Parts': '\\int u\\,dv = uv - \\int v\\,du',
    'Fundamental Theorem of Calculus': '\\int_a^b f\'(x)\\,dx = f(b) - f(a)',
    'Taylor Series': 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n',
    'Maclaurin Series': 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(0)}{n!}x^n',
    'Euler\'s Method': 'y_{n+1} = y_n + hf(x_n, y_n)',
    'L\'Hôpital\'s Rule': '\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f\'(x)}{g\'(x)}',
    // Differential Equations
    'Laplace Equation': '\\nabla^2 \\phi = 0',
    'Poisson Equation': '\\nabla^2 \\phi = f',
    'Heat Equation': '\\frac{\\partial u}{\\partial t} = \\alpha \\nabla^2 u',
    'Wave Equation': '\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\nabla^2 u',
    'Schrödinger Equation': 'i\\hbar \\frac{\\partial \\Psi}{\\partial t} = -\\frac{\\hbar^2}{2m}\\nabla^2\\Psi + V\\Psi',
    'Continuity Equation': '\\frac{\\partial \\rho}{\\partial t} + \\nabla \\cdot (\\rho \\vec{v}) = 0',
    'Navier-Stokes Equation': '\\rho \\left(\\frac{\\partial \\vec{v}}{\\partial t} + (\\vec{v} \\cdot \\nabla)\\vec{v}\\right) = -\\nabla p + \\mu \\nabla^2 \\vec{v} + \\vec{f}',
    // Geometry and Vector Calculus
    'Green Theorem': '\\oint_C (L\\,dx + M\\,dy) = \\iint_D \\left(\\frac{\\partial M}{\\partial x} - \\frac{\\partial L}{\\partial y}\\right) dA',
    'Stokes Theorem': '\\oint_{\\partial S} \\vec{F} \\cdot d\\vec{r} = \\iint_S (\\nabla \\times \\vec{F}) \\cdot d\\vec{S}',
    'Divergence Theorem': '\\iiint_V (\\nabla \\cdot \\vec{F}) dV = \\iint_S \\vec{F} \\cdot d\\vec{S}',
    'Gradient Definition': '\\nabla f = \\left( \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}, \\frac{\\partial f}{\\partial z} \\right)',
    'Curl Definition': '\\nabla \\times \\vec{F} = \\left( \\frac{\\partial F_z}{\\partial y} - \\frac{\\partial F_y}{\\partial z}, \\frac{\\partial F_x}{\\partial z} - \\frac{\\partial F_z}{\\partial x}, \\frac{\\partial F_y}{\\partial x} - \\frac{\\partial F_x}{\\partial y} \\right)',
    'Divergence Definition': '\\nabla \\cdot \\vec{F} = \\frac{\\partial F_x}{\\partial x} + \\frac{\\partial F_y}{\\partial y} + \\frac{\\partial F_z}{\\partial z}',
    // Complex Analysis
    'Euler Formula': 'e^{i\\theta} = \\cos(\\theta) + i\\sin(\\theta)',
    'Euler Identity': 'e^{i\\pi} + 1 = 0',
    'Cauchy Integral Formula': 'f(a) = \\frac{1}{2\\pi i} \\oint_{C} \\frac{f(z)}{z - a} dz',
    'Residue Theorem': '\\oint_C f(z)\\,dz = 2\\pi i \\sum \\text{Res}(f, a_k)',
    // Linear Algebra
    'Matrix Multiplication': '(AB)_{ij} = \\sum_{k=1}^{n} A_{ik}B_{kj}',
    'Dot Product': '\\vec{a} \\cdot \\vec{b} = \\sum_{i=1}^{n} a_i b_i',
    'Cross Product': '\\vec{a} \\times \\vec{b} = (a_2b_3 - a_3b_2, a_3b_1 - a_1b_3, a_1b_2 - a_2b_1)',
    'Cauchy-Schwarz Inequality': '|\\langle u,v \\rangle|^2 \\leq \\langle u,u \\rangle \\langle v,v \\rangle',
    'Triangle Inequality': '|x + y| \\leq |x| + |y|',
    'Eigenvalue Equation': 'A\\vec{v} = \\lambda\\vec{v}',
    // Probability & Statistics
    'Bayes Theorem': 'P(A|B) = \\frac{P(B|A)P(A)}{P(B)}',
    'Expected Value': 'E[X] = \\sum_{i} x_i P(x_i)',
    'Variance Formula': '\\mathrm{Var}(X) = E[X^2] - (E[X])^2',
    'Standard Deviation': '\\sigma = \\sqrt{\\mathrm{Var}(X)}',
    'Normal Distribution PDF': 'f(x) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} e^{-\\frac{(x - \\mu)^2}{2\\sigma^2}}',
    'Binomial Probability': 'P(X = k) = \\binom{n}{k} p^k (1 - p)^{n - k}',
    'Poisson Distribution': 'P(X = k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}',
    'Central Limit Theorem': '\\frac{\\bar{X} - \\mu}{\\sigma/\\sqrt{n}} \\to N(0, 1)',
    'Covariance': '\\mathrm{Cov}(X,Y) = E[(X - E[X])(Y - E[Y])]',
    'Correlation Coefficient': 'r = \\frac{\\mathrm{Cov}(X,Y)}{\\sigma_X \\sigma_Y}',
    // Physics-related (for completeness)
    'Einstein Mass-Energy': 'E = mc^2',
    'Planck Relation': 'E = hf',
    'Ohm\'s Law': 'V = IR',
    'Coulomb\'s Law': 'F = k \\frac{q_1 q_2}{r^2}',
    'Newton\'s Second Law': 'F = ma',
    'Gravitational Force': 'F = G \\frac{m_1 m_2}{r^2}',
    'Kinetic Energy': 'E_k = \\frac{1}{2}mv^2',
    'Work-Energy Theorem': 'W = \\Delta E_k',
    'Momentum': 'p = mv'
  },
  physics: {
    // Classical Mechanics
    'Newton First Law': '\\sum \\vec{F} = 0 \\Rightarrow \\text{constant velocity or rest}',
    'Newton Second Law': '\\vec{F} = m\\vec{a}',
    'Newton Third Law': '\\vec{F}_{12} = -\\vec{F}_{21}',
    'Momentum Definition': '\\vec{p} = m\\vec{v}',
    'Impulse-Momentum Theorem': '\\vec{F}\\Delta t = \\Delta \\vec{p}',
    'Work Done': 'W = \\vec{F} \\cdot \\vec{d}',
    'Kinetic Energy': 'E_k = \\frac{1}{2}mv^2',
    'Potential Energy': 'E_p = mgh',
    'Work-Energy Theorem': 'W = \\Delta E_k',
    'Power': 'P = \\frac{dW}{dt}',
    'Conservation of Momentum': '\\sum \\vec{p}_{\\text{initial}} = \\sum \\vec{p}_{\\text{final}}',
    'Conservation of Energy': 'E_{\\text{total}} = \\text{constant}',
    'Rotational Kinetic Energy': 'E_r = \\frac{1}{2}I\\omega^2',
    'Torque': '\\tau = rF\\sin(\\theta)',
    'Moment of Inertia': 'I = \\sum m_i r_i^2',
    'Angular Momentum': '\\vec{L} = I\\vec{\\omega}',
    'Newton\'s Law of Gravitation': 'F = G\\frac{m_1 m_2}{r^2}',
    'Gravitational Potential Energy': 'U = -G\\frac{m_1 m_2}{r}',
    'Kepler Third Law': 'T^2 \\propto r^3',
    // Thermodynamics
    'First Law of Thermodynamics': '\\Delta U = Q - W',
    'Second Law of Thermodynamics': '\\Delta S \\ge 0',
    'Ideal Gas Law': 'PV = nRT',
    'Boyle Law': 'P_1 V_1 = P_2 V_2',
    'Charles Law': '\\frac{V_1}{T_1} = \\frac{V_2}{T_2}',
    'Gay-Lussac Law': '\\frac{P_1}{T_1} = \\frac{P_2}{T_2}',
    'Combined Gas Law': '\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}',
    'Kinetic Theory': 'E = \\frac{3}{2}k_B T',
    'Entropy Definition': 'dS = \\frac{\\delta Q_{\\text{rev}}}{T}',
    'Carnot Efficiency': '\\eta = 1 - \\frac{T_C}{T_H}',
    'Thermal Expansion': '\\Delta L = \\alpha L_0 \\Delta T',
    // Electromagnetism
    'Coulomb Law': 'F = k_e \\frac{q_1 q_2}{r^2}',
    'Electric Field': '\\vec{E} = \\frac{\\vec{F}}{q}',
    'Electric Potential': 'V = \\frac{U}{q}',
    'Capacitance': 'C = \\frac{Q}{V}',
    'Energy Stored in Capacitor': 'U = \\frac{1}{2}CV^2',
    'Ohm Law': 'V = IR',
    'Power in Circuit': 'P = VI = I^2R = \\frac{V^2}{R}',
    'Resistors in Series': 'R_{eq} = R_1 + R_2 + \\cdots',
    'Resistors in Parallel': '\\frac{1}{R_{eq}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\cdots',
    'Kirchhoff Voltage Law': '\\sum V = 0',
    'Kirchhoff Current Law': '\\sum I_{\\text{in}} = \\sum I_{\\text{out}}',
    'Lorentz Force': '\\vec{F} = q(\\vec{E} + \\vec{v} \\times \\vec{B})',
    'Magnetic Flux': '\\Phi_B = \\int \\vec{B} \\cdot d\\vec{A}',
    'Faraday Law': '\\mathcal{E} = -\\frac{d\\Phi_B}{dt}',
    'Ampere Law': '\\oint \\vec{B} \\cdot d\\vec{l} = \\mu_0 I',
    'Gauss Law for Electricity': '\\oint \\vec{E} \\cdot d\\vec{A} = \\frac{Q_{\\text{enc}}}{\\epsilon_0}',
    'Gauss Law for Magnetism': '\\oint \\vec{B} \\cdot d\\vec{A} = 0',
    'Maxwell Equations': '\\begin{cases} \\nabla \\cdot \\vec{E} = \\frac{\\rho}{\\epsilon_0} \\\\ \\nabla \\cdot \\vec{B} = 0 \\\\ \\nabla \\times \\vec{E} = -\\frac{\\partial \\vec{B}}{\\partial t} \\\\ \\nabla \\times \\vec{B} = \\mu_0 \\vec{J} + \\mu_0\\epsilon_0 \\frac{\\partial \\vec{E}}{\\partial t} \\end{cases}',
    'Magnetic Force on Current': '\\vec{F} = I\\vec{L} \\times \\vec{B}',
    'Inductance': '\\mathcal{E} = -L \\frac{dI}{dt}',
    // Waves & Optics
    'Wave Equation': '\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\nabla^2 u',
    'Wave Speed': 'v = f\\lambda',
    'Snell Law': 'n_1 \\sin \\theta_1 = n_2 \\sin \\theta_2',
    'Lens Equation': '\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}',
    'Magnification': 'M = -\\frac{d_i}{d_o}',
    'Diffraction Grating': 'd\\sin\\theta = m\\lambda',
    'Interference Condition': '2d\\sin\\theta = m\\lambda',
    'Doppler Effect (Sound)': 'f\' = f \\frac{v \\pm v_o}{v \\mp v_s}',
    // Quantum Mechanics
    'Planck Energy': 'E = h\\nu',
    'Energy of Photon': 'E = \\frac{hc}{\\lambda}',
    'De Broglie Wavelength': '\\lambda = \\frac{h}{p}',
    'Uncertainty Principle': '\\Delta x \\Delta p \\geq \\frac{\\hbar}{2}',
    'Schrödinger Equation': 'i\\hbar \\frac{\\partial \\psi}{\\partial t} = \\hat{H}\\psi',
    'Time-Independent Schrödinger': '-\\frac{\\hbar^2}{2m}\\nabla^2\\psi + V\\psi = E\\psi',
    'Probability Density': '|\\psi|^2 = \\psi^*\\psi',
    'Normalization Condition': '\\int |\\psi|^2 d\\tau = 1',
    'Energy Levels of Hydrogen': 'E_n = -\\frac{13.6\\,\\text{eV}}{n^2}',
    'Photoelectric Effect': 'E_k = h\\nu - \\phi',
    'Compton Scattering': '\\lambda\' - \\lambda = \\frac{h}{mc}(1 - \\cos\\theta)',
    'Bohr Radius': 'a_0 = \\frac{4\\pi\\epsilon_0\\hbar^2}{me^2}',
    'Pauli Exclusion Principle': 'n_i \\leq 2',
    'Heisenberg Equation of Motion': '\\frac{d\\hat{A}}{dt} = \\frac{i}{\\hbar}[\\hat{H}, \\hat{A}] + \\frac{\\partial \\hat{A}}{\\partial t}',
    // Relativity
    'Energy-Mass Equivalence': 'E = mc^2',
    'Relativistic Momentum': 'p = \\gamma mv',
    'Lorentz Factor': '\\gamma = \\frac{1}{\\sqrt{1 - \\frac{v^2}{c^2}}}',
    'Time Dilation': '\\Delta t\' = \\gamma \\Delta t',
    'Length Contraction': 'L\' = \\frac{L}{\\gamma}',
    'Relativistic Energy': 'E^2 = (pc)^2 + (m_0 c^2)^2',
    'Einstein Field Equations': 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}',
    'Lorentz Transformations': '\\begin{cases} x\' = \\gamma(x - vt) \\\\ t\' = \\gamma(t - \\frac{vx}{c^2}) \\end{cases}',
    // Analytical Mechanics
    'Lagrangian': 'L = T - V',
    'Euler-Lagrange Equation': '\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{q}_i}\\right) - \\frac{\\partial L}{\\partial q_i} = 0',
    'Hamiltonian': 'H = \\sum_i p_i \\dot{q}_i - L',
    'Hamilton Equations': '\\begin{cases} \\frac{dq_i}{dt} = \\frac{\\partial H}{\\partial p_i} \\\\ \\frac{dp_i}{dt} = -\\frac{\\partial H}{\\partial q_i} \\end{cases}',
    'Action Principle': '\\delta S = 0, \\quad S = \\int_{t_1}^{t_2} L\\,dt',
    // Fluid Dynamics & Continuum
    'Continuity Equation': '\\frac{\\partial \\rho}{\\partial t} + \\nabla \\cdot (\\rho\\vec{v}) = 0',
    'Bernoulli Equation': 'P + \\frac{1}{2}\\rho v^2 + \\rho gh = \\text{constant}',
    'Navier-Stokes': '\\rho\\left(\\frac{\\partial \\vec{v}}{\\partial t} + \\vec{v}\\cdot\\nabla\\vec{v}\\right) = -\\nabla p + \\mu\\nabla^2 \\vec{v} + \\vec{f}',
    // Electrodynamics & Relativistic Form
    'Electromagnetic Energy Density': 'u = \\frac{1}{2}(\\epsilon_0 E^2 + \\frac{B^2}{\\mu_0})',
    'Poynting Vector': '\\vec{S} = \\frac{1}{\\mu_0}(\\vec{E} \\times \\vec{B})',
    'Continuity of Charge': '\\nabla \\cdot \\vec{J} + \\frac{\\partial \\rho}{\\partial t} = 0',
    // Modern Physics & Cosmology
    'Hubble Law': 'v = H_0 d',
    'Redshift Relation': '1 + z = \\frac{\\lambda_{\\text{observed}}}{\\lambda_{\\text{emitted}}}',
    'Blackbody Radiation (Stefan–Boltzmann)': 'P = \\sigma A T^4',
    'Wien Displacement Law': '\\lambda_{\\text{max}} T = b'
  },
  ml: {
    // Regression
    'Linear Regression': 'y = \\theta_0 + \\theta_1 x + \\epsilon',
    'Multiple Linear Regression': 'y = \\theta_0 + \\theta_1 x_1 + \\dots + \\theta_n x_n + \\epsilon',
    'Polynomial Regression': 'y = \\theta_0 + \\theta_1 x + \\theta_2 x^2 + \\dots + \\theta_n x^n',
    'Logistic Regression': 'p = \\frac{1}{1 + e^{-(\\theta_0 + \\theta_1 x)}}',
    'Cost Function (MSE)': 'J(\\theta) = \\frac{1}{2m} \\sum_{i=1}^{m} (h_\\theta(x^{(i)}) - y^{(i)})^2',
    'Gradient Descent': '\\theta_j := \\theta_j - \\alpha \\frac{\\partial}{\\partial \\theta_j} J(\\theta)',
    'Normal Equation': '\\theta = (X^TX)^{-1}X^Ty',
    // Classification & Probabilistic Models
    'Sigmoid Function': '\\sigma(x) = \\frac{1}{1 + e^{-x}}',
    'Tanh Function': '\\tanh(x) = \\frac{e^x - e^{-x}}{e^x + e^{-x}}',
    'Softmax Function': 'p_i = \\frac{e^{z_i}}{\\sum_{j=1}^{K} e^{z_j}}',
    'Cross Entropy Loss': 'H(p,q) = -\\sum_{i=1}^{n} p(x_i) \\log q(x_i)',
    'KL Divergence': 'D_{KL}(P \\parallel Q) = \\sum_x P(x) \\log \\frac{P(x)}{Q(x)}',
    'Bayes Theorem': 'P(A|B) = \\frac{P(B|A)P(A)}{P(B)}',
    'Naive Bayes Classification': 'P(C_k|x) \\propto P(C_k) \\prod_{i=1}^{n} P(x_i|C_k)',
    // Neural Networks
    'Perceptron Output': 'y = \\begin{cases} 1 & \\text{if } w \\cdot x + b > 0 \\\\ 0 & \\text{otherwise} \\end{cases}',
    'ReLU Activation': 'f(x) = \\max(0, x)',
    'Leaky ReLU': 'f(x) = \\begin{cases} x & x > 0 \\\\ \\alpha x & x \\le 0 \\end{cases}',
    'Neuron Output': 'a = f(\\sum_{i} w_i x_i + b)',
    'Feedforward Layer': 'a^{[l]} = f(W^{[l]} a^{[l-1]} + b^{[l]})',
    'Loss Function (MSE)': 'L = \\frac{1}{m} \\sum_{i=1}^{m} (y_i - \\hat{y}_i)^2',
    'Backpropagation Gradient': '\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial a} \\cdot \\frac{\\partial a}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}',
    // Optimization
    'Gradient Descent Update': '\\theta := \\theta - \\alpha \\nabla_\\theta J(\\theta)',
    'Stochastic Gradient Descent': '\\theta := \\theta - \\alpha \\nabla_\\theta J(\\theta; x^{(i)}; y^{(i)})',
    'Momentum Update': 'v_t = \\beta v_{t-1} + (1-\\beta) \\nabla_\\theta J(\\theta); \\quad \\theta := \\theta - \\alpha v_t',
    'RMSProp Update': 'E[g^2]_t = \\beta E[g^2]_{t-1} + (1-\\beta) g_t^2; \\quad \\theta := \\theta - \\frac{\\alpha}{\\sqrt{E[g^2]_t + \\epsilon}} g_t',
    'Adam Update': 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1) g_t; \\quad v_t = \\beta_2 v_{t-1} + (1-\\beta_2) g_t^2; \\quad \\hat{m}_t = \\frac{m_t}{1-\\beta_1^t}; \\quad \\hat{v}_t = \\frac{v_t}{1-\\beta_2^t}; \\quad \\theta := \\theta - \\alpha \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon}',
    // Regularization
    'L1 Regularization': 'J(\\theta) = J(\\theta) + \\lambda \\sum_j |\\theta_j|',
    'L2 Regularization': 'J(\\theta) = J(\\theta) + \\lambda \\sum_j \\theta_j^2',
    'Elastic Net': 'J(\\theta) = J(\\theta) + \\lambda_1 \\sum_j |\\theta_j| + \\lambda_2 \\sum_j \\theta_j^2',
    // Support Vector Machines
    'Linear SVM Decision Boundary': 'f(x) = w^Tx + b',
    'Hinge Loss': 'L = \\sum_i \\max(0, 1 - y_i(w^T x_i + b))',
    'SVM Optimization': '\\min_w \\frac{1}{2} ||w||^2 \\quad \\text{s.t. } y_i(w^Tx_i + b) \\ge 1',
    // Probability & Information
    'Entropy': 'H(X) = -\\sum_{i} p(x_i) \\log p(x_i)',
    'Mutual Information': 'I(X;Y) = H(X) - H(X|Y)',
    'Information Gain': 'IG(T, X) = H(T) - \\sum_v \\frac{|T_v|}{|T|} H(T_v)',
    // Decision Trees
    'Gini Impurity': 'Gini = 1 - \\sum_i p_i^2',
    'Entropy Impurity': 'Entropy = -\\sum_i p_i \\log_2 p_i',
    // Clustering
    'K-Means Objective': 'J = \\sum_{i=1}^{k} \\sum_{x \\in C_i} ||x - \\mu_i||^2',
    'DBSCAN Density': '\\rho = \\frac{\\text{number of points in neighborhood}}{\\text{volume}}',
    // Dimensionality Reduction
    'PCA Covariance Matrix': '\\Sigma = \\frac{1}{n} X^TX',
    'Eigen Decomposition for PCA': '\\Sigma v_i = \\lambda_i v_i',
    'SVD': 'X = U \\Sigma V^T',
    // Deep Learning & Attention
    'Attention Mechanism': '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V',
    'Transformer Output': '\\text{Output} = \\text{SoftMax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V',
    'Scaled Dot-Product Attention': 'Attention(Q,K,V) = softmax(\\frac{QK^T}{\\sqrt{d_k}})V',
    'Multi-Head Attention': 'MultiHead(Q,K,V) = Concat(head_1, ..., head_h) W^O',
    'Layer Normalization': '\\text{LN}(x) = \\frac{x - \\mu}{\\sigma} \\gamma + \\beta'
  },
  chemistry: {
    // General Chemistry
    'Ideal Gas Law': 'PV = nRT',
    'Partial Pressure (Dalton Law)': 'P_i = X_i P_{total}',
    'Density of Gas': '\\rho = \\frac{PM}{RT}',
    'Molarity': 'M = \\frac{n}{V}',
    'Molality': 'm = \\frac{n_{solute}}{kg_{solvent}}',
    'Normality': 'N = \\frac{eq}{L}',
    'Mass Percent': '\\%w/w = \\frac{mass_{solute}}{mass_{solution}} \\times 100',
    'Mole Fraction': 'X_i = \\frac{n_i}{\\sum_j n_j}',
    // Thermodynamics
    'First Law of Thermodynamics': '\\Delta U = Q - W',
    'Enthalpy': 'H = U + PV',
    'Gibbs Free Energy': 'G = H - TS',
    'Helmholtz Free Energy': 'A = U - TS',
    'Gibbs-Helmholtz Equation': '\\Delta G = \\Delta H - T\\Delta S',
    'Entropy Change': '\\Delta S = \\int \\frac{dQ_{rev}}{T}',
    'Chemical Potential': '\\mu_i = \\left(\\frac{\\partial G}{\\partial n_i}\\right)_{T,P,n_{j\\neq i}}',
    'Van\'t Hoff Equation': '\\ln K = -\\frac{\\Delta H^0}{RT} + \\frac{\\Delta S^0}{R}',
    // Kinetics
    'Rate Law': 'r = k[A]^m[B]^n',
    'Integrated Rate Law (1st Order)': '[A] = [A]_0 e^{-kt}',
    'Integrated Rate Law (2nd Order)': '\\frac{1}{[A]} = \\frac{1}{[A]_0} + kt',
    'Arrhenius Equation': 'k = A e^{-E_a/(RT)}',
    'Half-Life (1st Order)': 't_{1/2} = \\frac{0.693}{k}',
    'Collision Theory': 'k = P Z e^{-E_a/(RT)}',
    'Transition State Theory': 'k = \\frac{k_B T}{h} e^{-\\Delta G^\\ddagger/(RT)}',
    // Equilibrium
    'Equilibrium Constant': 'K_c = \\frac{[C]^c [D]^d}{[A]^a [B]^b}',
    'Reaction Quotient': 'Q = \\frac{[C]^c [D]^d}{[A]^a [B]^b}',
    'Le Chatelier Principle': 'System shifts to counteract change',
    'Henderson-Hasselbalch': 'pH = pK_a + \\log \\frac{[A^-]}{[HA]}',
    'Ostwald\'s Dilution Law': 'K_a = \\frac{\\alpha^2 c}{1-\\alpha}',
    'pH Definition': 'pH = -\\log[H^+]',
    'pOH Definition': 'pOH = -\\log[OH^-]',
    'Relationship': 'pH + pOH = 14',
    // Electrochemistry
    'Nernst Equation': 'E = E^0 - \\frac{RT}{nF} \\ln Q',
    'Standard Cell Potential': 'E_{cell}^0 = E_{cathode}^0 - E_{anode}^0',
    'Gibbs & Cell Potential': '\\Delta G = -n F E',
    'Faraday\'s Law': 'm = \\frac{Q M}{n F}, \\quad Q = I t',
    // Spectroscopy & Light
    'Beer-Lambert Law': 'A = \\epsilon l c',
    'Transmittance': 'T = \\frac{I}{I_0}',
    'Bragg Law': 'n\\lambda = 2d\\sin\\theta',
    'Planck Relation': 'E = h\\nu = \\frac{hc}{\\lambda}',
    'Rydberg Equation': '\\frac{1}{\\lambda} = R_H \\left( \\frac{1}{n_1^2} - \\frac{1}{n_2^2} \\right)',
    // Atomic & Molecular Chemistry
    'Schrödinger Equation': '\\hat{H}\\psi = E\\psi',
    'de Broglie Wavelength': '\\lambda = \\frac{h}{p}',
    'Heisenberg Uncertainty': '\\Delta x \\Delta p \\ge \\frac{\\hbar}{2}',
    'Bohr Radius': 'a_0 = \\frac{4\\pi\\epsilon_0 \\hbar^2}{m e^2}',
    'Radii of Electron Orbit': 'r_n = n^2 a_0/Z',
    'Energy Levels (Hydrogen)': 'E_n = -\\frac{13.6 \\text{ eV}}{n^2}',
    // Solutions & Colligative Properties
    'Raoult\'s Law': 'P_A = X_A P_A^0',
    'Vapor Pressure Lowering': '\\Delta P = X_B P_A^0',
    'Boiling Point Elevation': '\\Delta T_b = K_b m',
    'Freezing Point Depression': '\\Delta T_f = K_f m',
    'Osmotic Pressure': '\\Pi = MRT',
    // Real Gases
    'Van der Waals': '(P + \\frac{a n^2}{V^2})(V - nb) = nRT',
    'Compressibility Factor': 'Z = \\frac{PV}{nRT}',
    // Statistical & Thermal Chemistry
    'Boltzmann Distribution': '\\frac{N_i}{N} = \\frac{g_i e^{-\\epsilon_i/(kT)}}{Z}',
    'Partition Function': 'Z = \\sum_i g_i e^{-\\epsilon_i/(kT)}',
    'Average Energy': '\\langle E \\rangle = \\frac{\\sum_i \\epsilon_i e^{-\\epsilon_i/(kT)}}{\\sum_i e^{-\\epsilon_i/(kT)}}',
    'Entropy (Statistical)': 'S = k_B \\ln \\Omega',
    'Gibbs Free Energy (Statistical)': 'G = -k_B T \\ln Q'
  },
  biology: {
    // Genetics & Population Biology
    'Hardy-Weinberg Equation': 'p^2 + 2pq + q^2 = 1',
    'Allele Frequency Relation': 'p + q = 1',
    'Genetic Drift Variance': '\\sigma^2 = \\frac{pq}{2N_e}',
    'Mutation Rate': '\\mu = \\frac{D}{2T}',
    'Heritability (Broad Sense)': 'H^2 = \\frac{V_G}{V_P}',
    'Heritability (Narrow Sense)': 'h^2 = \\frac{V_A}{V_P}',
    'Selection Differential': 'S = \\bar{X}_s - \\bar{X}',
    'Response to Selection': 'R = h^2 S',
    'Fitness': 'w_i = \\frac{n_i}{n_{max}}',
    'Mean Fitness': '\\bar{w} = \\sum p_i w_i',
    // Biochemistry
    'Michaelis-Menten Equation': 'v = \\frac{V_{max}[S]}{K_m + [S]}',
    'Lineweaver-Burk Plot': '\\frac{1}{v} = \\frac{K_m}{V_{max}[S]} + \\frac{1}{V_{max}}',
    'Hill Equation': 'Y = \\frac{[X]^n}{K_d + [X]^n}',
    'Enzyme Turnover Number': 'k_{cat} = \\frac{V_{max}}{[E]_t}',
    'Catalytic Efficiency': '\\frac{k_{cat}}{K_m}',
    'Arrhenius (Biochemical Rate)': 'k = A e^{-E_a/(RT)}',
    'Gibbs Free Energy (Biochemical)': '\\Delta G = \\Delta G^0 + RT \\ln Q',
    'ATP Hydrolysis': 'ATP + H_2O \\rightarrow ADP + P_i + Energy',
    'pH Definition': 'pH = -\\log[H^+]',
    'Buffer Capacity': '\\beta = \\frac{dB}{d(pH)}',
    // Ecology & Population Dynamics
    'Exponential Growth': '\\frac{dN}{dt} = rN',
    'Logistic Growth': '\\frac{dN}{dt} = rN\\left(1 - \\frac{N}{K}\\right)',
    'Carrying Capacity': 'K = \\frac{r}{a}',
    'Population Doubling Time': 't_d = \\frac{\\ln 2}{r}',
    'Lotka-Volterra Predator-Prey': '\\begin{cases} \\frac{dx}{dt} = \\alpha x - \\beta xy \\\\ \\frac{dy}{dt} = \\delta xy - \\gamma y \\end{cases}',
    'Net Reproductive Rate': 'R_0 = \\sum l_x m_x',
    'Intrinsic Growth Rate': 'r = \\ln R_0 / T',
    'Carrying Capacity (Chemostat)': 'K = \\frac{D(S_0 - S)}{Y}',
    'Primary Productivity': 'NPP = GPP - R',
    'Biomass Production': 'B = P - R',
    // Physiology & Biophysics
    'Nernst Potential': 'E = \\frac{RT}{zF} \\ln \\frac{[ion]_{out}}{[ion]_{in}}',
    'Goldman-Hodgkin-Katz Equation': 'E_m = \\frac{RT}{F} \\ln \\frac{P_K[K^+]_o + P_{Na}[Na^+]_o + P_{Cl}[Cl^-]_i}{P_K[K^+]_i + P_{Na}[Na^+]_i + P_{Cl}[Cl^-]_o}',
    'Poiseuille\'s Law': 'Q = \\frac{\\pi r^4 \\Delta P}{8 \\eta L}',
    'Ohm\'s Law (Neural)': 'V = IR',
    'Fick\'s Law of Diffusion': 'J = -D \\frac{dC}{dx}',
    'Osmotic Pressure': '\\Pi = iCRT',
    'Membrane Potential Energy': '\\Delta G = z F \\Delta \\Psi',
    'Cardiac Output': 'CO = HR \\times SV',
    'Blood Pressure': 'BP = CO \\times TPR',
    'Lung Compliance': 'C = \\frac{\\Delta V}{\\Delta P}',
    // Cellular Biology
    'Surface Area to Volume Ratio': '\\frac{SA}{V} = \\frac{3}{r}',
    'Diffusion Time': 't = \\frac{x^2}{2D}',
    'Oxygen Consumption': 'Q = VO_2 = Q_{10}^{(T - T_0)/10}',
    'Gibbs Free Energy (Transport)': '\\Delta G = RT \\ln \\frac{[C]_2}{[C]_1}',
    'ATP Yield (Aerobic Respiration)': 'C_6H_{12}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O + 36ATP',
    'Light Energy Absorption': 'E = h\\nu',
    // Neurobiology
    'Action Potential Velocity': 'v = \\sqrt{\\frac{a}{2R_m R_i}}',
    'Membrane Capacitance': 'C_m = \\epsilon \\frac{A}{d}',
    'Synaptic Current': 'I = g(V - E_{rev})',
    'Neural Firing Rate': 'r = \\frac{1}{ISI}',
    'EPSP Summation': 'V_{total} = \\sum_i V_i e^{-t_i/\\tau}',
    // Molecular Biology & Biostatistics
    'DNA Melting Temperature': 'T_m = 64.9 + 41\\frac{(G + C - 16.4)}{A + T + G + C}',
    'DNA Concentration (A260)': 'C = A_{260} \\times 50\\, \\text{µg/mL}',
    'Beer-Lambert (Biology)': 'A = \\epsilon l c',
    'PCR Amplification': 'N = N_0 (1 + E)^n',
    'Enzyme Activity (Specific)': '\\text{Activity} = \\frac{\\text{µmol product}}{\\text{min·mg enzyme}}',
    'Doubling Time (Cells)': 't_d = \\frac{\\ln 2}{\\mu}',
    'Relative Growth Rate': 'RGR = \\frac{1}{W} \\frac{dW}{dt}',
    'Mean Growth Rate': 'k = \\frac{\\ln W_2 - \\ln W_1}{t_2 - t_1}',
    'Population Variance': '\\sigma^2 = \\frac{\\sum (x_i - \\bar{x})^2}{N}',
    'Coefficient of Variation': 'CV = \\frac{\\sigma}{\\bar{x}} \\times 100',
    // Evolution & Systems Biology
    'Mutation-Selection Balance': 'q = \\sqrt{\\frac{\\mu}{s}}',
    'Malthusian Growth': 'N_t = N_0 e^{rt}',
    'Allometric Scaling': 'Y = Y_0 M^b',
    'Metabolic Rate Scaling': 'B = B_0 M^{3/4}',
    'Body Temperature Regulation': '\\Delta Q = mc\\Delta T',
    'Energy Balance': 'E_{intake} = E_{output} + E_{stored}'
  },
  engineering: {
    // Electrical Engineering
    'Ohm Law': 'V = IR',
    'Power': 'P = VI = I^2R = \\frac{V^2}{R}',
    'Capacitance': 'C = \\frac{Q}{V}',
    'Inductance': 'V = L \\frac{dI}{dt}',
    'Resonant Frequency': 'f_0 = \\frac{1}{2\\pi\\sqrt{LC}}',
    'Impedance': 'Z = \\sqrt{R^2 + (X_L - X_C)^2}',
    'Transformer Equation': '\\frac{V_1}{V_2} = \\frac{N_1}{N_2}',
    'Coulomb\'s Law': 'F = k\\frac{q_1q_2}{r^2}',
    'Electric Field': 'E = \\frac{F}{q}',
    'Magnetic Flux': '\\Phi = B A \\cos(\\theta)',
    'Faraday\'s Law': '\\mathcal{E} = -\\frac{d\\Phi}{dt}',
    'Lorentz Force': '\\vec{F} = q(\\vec{E} + \\vec{v} \\times \\vec{B})',
    // Mechanical Engineering
    'Stress-Strain': '\\sigma = E\\epsilon',
    'Shear Stress': '\\tau = \\frac{F}{A}',
    'Torsion Equation': '\\frac{T}{J} = \\frac{\\tau}{r} = \\frac{G\\theta}{L}',
    'Moment of Inertia': 'I = \\int y^2 \\, dA',
    'Beam Deflection': '\\frac{d^2y}{dx^2} = \\frac{M(x)}{EI}',
    'Cantilever Beam': '\\delta = \\frac{FL^3}{3EI}',
    'Buckling Load': 'P_{cr} = \\frac{\\pi^2 EI}{(KL)^2}',
    'Bending Stress': '\\sigma = \\frac{M y}{I}',
    'Axial Deformation': '\\delta = \\frac{PL}{AE}',
    'Spring Stiffness': 'k = \\frac{F}{\\delta}',
    'Rotational Kinetic Energy': 'E_k = \\frac{1}{2}I\\omega^2',
    'Power Transmission': 'P = T\\omega',
    // Thermodynamics & Heat Transfer
    'Heat Transfer': 'q = -k \\nabla T',
    'Fourier\'s Law (1D)': 'q_x = -kA \\frac{dT}{dx}',
    'Newton\'s Law of Cooling': 'q = hA(T_s - T_\\infty)',
    'Stefan-Boltzmann Law': 'q = \\sigma\\epsilon A T^4',
    'Carnot Efficiency': '\\eta = 1 - \\frac{T_L}{T_H}',
    'First Law of Thermodynamics': '\\Delta U = Q - W',
    'Second Law (Entropy)': '\\Delta S \\ge \\int \\frac{\\delta Q}{T}',
    'Ideal Gas Law': 'PV = nRT',
    'Isentropic Relation': '\\frac{T_2}{T_1} = \\left(\\frac{P_2}{P_1}\\right)^{\\frac{\\gamma-1}{\\gamma}}',
    'Thermal Efficiency (Otto Cycle)': '\\eta = 1 - \\frac{1}{r^{\\gamma - 1}}',
    'Specific Heat Relation': 'C_p - C_v = R',
    // Fluid Mechanics
    'Bernoulli': '\\frac{1}{2}\\rho v^2 + \\rho g h + p = \\text{constant}',
    'Continuity Equation': 'A_1 v_1 = A_2 v_2',
    'Reynolds Number': 'Re = \\frac{\\rho v L}{\\mu}',
    'Darcy-Weisbach': 'h_f = f \\frac{L}{D} \\frac{v^2}{2g}',
    'Hagen-Poiseuille': 'Q = \\frac{\\pi r^4 \\Delta P}{8 \\mu L}',
    'Drag Force': 'F_d = \\frac{1}{2} C_d \\rho A v^2',
    'Lift Force': 'F_L = \\frac{1}{2} C_L \\rho A v^2',
    'Hydrostatic Pressure': 'p = \\rho g h',
    'Stokes Law': 'F = 6 \\pi \\mu r v',
    'Navier-Stokes': '\\rho\\left(\\frac{\\partial \\vec{v}}{\\partial t} + \\vec{v}\\cdot\\nabla \\vec{v}\\right) = -\\nabla p + \\mu\\nabla^2 \\vec{v} + \\vec{f}',
    // Civil & Structural Engineering
    'Hooke\'s Law': '\\sigma = E\\epsilon',
    'Modulus of Resilience': 'U_r = \\frac{\\sigma_y^2}{2E}',
    'Strain Energy': 'U = \\frac{1}{2}\\sigma\\epsilon',
    'Shear Force & Bending Moment Relation': '\\frac{dM}{dx} = V',
    'Deflection of Simply Supported Beam': '\\delta = \\frac{5wL^4}{384EI}',
    'Shear Stress in Beam': '\\tau = \\frac{VQ}{Ib}',
    'Truss Joint Equilibrium': '\\sum F_x = 0, \\sum F_y = 0',
    'Soil Bearing Capacity': 'q_u = cN_c + \\sigma N_q + 0.5 \\gamma B N_\\gamma',
    'Darcy\'s Law (Soil Flow)': 'q = k i A',
    'Settlement Equation': 'S = \\frac{C_c H}{1 + e_0} \\log \\frac{\\sigma_0 + \\Delta \\sigma}{\\sigma_0}',
    // Materials & Misc.
    'Poisson\'s Ratio': '\\nu = -\\frac{\\epsilon_{transverse}}{\\epsilon_{axial}}',
    'Thermal Expansion': '\\Delta L = \\alpha L_0 \\Delta T',
    'Fatigue Life (Basquin\'s Law)': '\\sigma_a = \\sigma_f\' (2N_f)^b',
    'Creep Rate (Norton\'s Law)': '\\dot{\\epsilon} = A\\sigma^n',
    'Diffusion (Fick\'s Law)': 'J = -D \\frac{dC}{dx}',
    'Energy Conservation': '\\sum E_{in} = \\sum E_{out}'
  },
  economics: {
    'Present Value': 'PV = \\frac{FV}{(1+r)^n}',
    'Compound Interest': 'A = P(1 + \\frac{r}{n})^{nt}',
    'Elasticity': 'E = \\frac{\\% \\Delta Q}{\\% \\Delta P}',
    'Cobb-Douglas': 'Y = A L^\\alpha K^\\beta',
    'Black-Scholes': '\\frac{\\partial V}{\\partial t} + \\frac{1}{2}\\sigma^2 S^2 \\frac{\\partial^2 V}{\\partial S^2} + rS \\frac{\\partial V}{\\partial S} - rV = 0',
    'GDP': 'Y = C + I + G + (X - M)',
    'Phillips Curve': '\\pi = \\pi_e - \\beta(u - u_n) + \\nu',
    'Solow Growth': '\\frac{dk}{dt} = s f(k) - (n+g+\\delta)k',
    'IS-LM Model': '\\begin{cases} Y = C(Y - T) + I(r) + G \\\\ M/P = L(r, Y) \\end{cases}',
  },
  statistics: {
    'Normal Distribution': 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{1}{2}(\\frac{x-\\mu}{\\sigma})^2}',
    'Bayes Theorem': 'P(A|B) = \\frac{P(B|A)P(A)}{P(B)}',
    'Expected Value': 'E[X] = \\sum_{i=1}^{n} x_i p_i',
    'Variance': 'Var(X) = E[(X - \\mu)^2] = E[X^2] - (E[X])^2',
    'Standard Error': 'SE = \\frac{\\sigma}{\\sqrt{n}}',
    'Chi-Square': '\\chi^2 = \\sum \\frac{(O_i - E_i)^2}{E_i}',
    'Correlation': '\\rho_{XY} = \\frac{Cov(X,Y)}{\\sigma_X \\sigma_Y}',
    'Linear Regression': 'y_i = \\beta_0 + \\beta_1 x_i + \\epsilon_i',
    'Central Limit Theorem': '\\bar{X} \\sim N(\\mu, \\frac{\\sigma^2}{n})',
    'Poisson Distribution': 'P(X=k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}',
    'Binomial Distribution': 'P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}',
  },
  'computer-science': {
    'Big O Notation': 'T(n) = O(f(n))',
    'Master Theorem': 'T(n) = aT(\\frac{n}{b}) + f(n)',
    'Shannon Entropy': 'H(X) = -\\sum_{i=1}^{n} P(x_i) \\log_b P(x_i)',
    'Bayes Classifier': 'P(Y|X) = \\frac{P(X|Y)P(Y)}{P(X)}',
    'TF-IDF': '\\text{tf-idf}(t,d) = \\text{tf}(t,d) \\times \\log\\frac{N}{\\text{df}(t)}',
    'PageRank': 'PR(A) = (1-d) + d \\sum_{i=1}^{n} \\frac{PR(T_i)}{C(T_i)}',
    'Backpropagation': '\\delta^{(l)} = ((W^{(l+1)})^T \\delta^{(l+1)}) \\odot f\'(z^{(l)})',
    'Softmax': '\\sigma(\\vec{z})_i = \\frac{e^{z_i}}{\\sum_{j=1}^K e^{z_j}}',
    'Cross-Entropy Loss': 'L = -\\frac{1}{N} \\sum_{i=1}^N \\sum_{j=1}^M y_{ij} \\log(\\hat{y}_{ij})',
  },
  quantum: {
    'Schrödinger Equation': 'i\\hbar \\frac{\\partial}{\\partial t} |\\psi(t)\\rangle = \\hat{H} |\\psi(t)\\rangle',
    'Heisenberg Uncertainty': '\\sigma_x \\sigma_p \\geq \\frac{\\hbar}{2}',
    'Pauli Matrices': '\\sigma_x = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}, \\sigma_y = \\begin{pmatrix} 0 & -i \\\\ i & 0 \\end{pmatrix}, \\sigma_z = \\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}',
    'Commutation Relations': '[\\hat{x}, \\hat{p}] = i\\hbar',
    'Quantum Harmonic Oscillator': 'E_n = \\hbar\\omega(n + \\frac{1}{2})',
    'Bell State': '|\\Phi^+\\rangle = \\frac{1}{\\sqrt{2}}(|00\\rangle + |11\\rangle)',
    'Quantum Gate': 'U = e^{-iHt}',
    'Density Matrix': '\\rho = \\sum_i p_i |\\psi_i\\rangle\\langle\\psi_i|',
  },
  astronomy: {
    // Orbital Mechanics
    'Kepler First Law': 'e = \\frac{r_a - r_p}{r_a + r_p}',
    'Kepler Second Law': '\\frac{dA}{dt} = \\text{constant}',
    'Kepler Third Law': 'T^2 = \\frac{4\\pi^2}{G(M+m)} a^3',
    'Orbital Velocity': 'v = \\sqrt{\\frac{GM}{r}}',
    'Escape Velocity': 'v_{esc} = \\sqrt{\\frac{2GM}{r}}',
    'Centripetal Force': 'F = \\frac{mv^2}{r}',
    'Gravitational Force': 'F = G\\frac{m_1 m_2}{r^2}',
    'Gravitational Potential Energy': 'U = -\\frac{GMm}{r}',
    'Specific Orbital Energy': '\\epsilon = -\\frac{GM}{2a}',
    'Angular Momentum': 'L = mvr',
    'Roche Limit': 'd = R_p \\left(2 \\frac{\\rho_p}{\\rho_s}\\right)^{1/3}',
    'Hill Sphere Radius': 'r_H = a \\left(\\frac{m}{3M}\\right)^{1/3}',
    // Astrophysics & Stars
    'Stefan-Boltzmann': 'j^\\star = \\sigma T^4',
    'Planck Radiation': 'B_\\nu(\\nu, T) = \\frac{2h\\nu^3}{c^2} \\frac{1}{e^{h\\nu/(kT)} - 1}',
    'Wien Displacement': '\\lambda_{max} T = 2.898 \\times 10^{-3} \\, \\text{m·K}',
    'Luminosity': 'L = 4\\pi R^2 \\sigma T^4',
    'Apparent Magnitude': 'm - M = 5 \\log_{10}\\left(\\frac{d}{10}\\right)',
    'Flux-Luminosity Relation': 'F = \\frac{L}{4\\pi d^2}',
    'Mass-Luminosity Relation': 'L \\propto M^{3.5}',
    'Eddington Luminosity': 'L_{Edd} = \\frac{4\\pi G M m_p c}{\\sigma_T}',
    'Main Sequence Lifetime': 't_{MS} \\propto \\frac{M}{L}',
    'Chandrasekhar Limit': 'M_{Ch} = 1.44 M_\\odot',
    'Degeneracy Pressure': 'P = K \\rho^{5/3}',
    // Cosmology
    'Hubble Law': 'v = H_0 d',
    'Hubble Parameter': 'H(t) = \\frac{\\dot{a}}{a}',
    'Critical Density': '\\rho_c = \\frac{3H^2}{8\\pi G}',
    'Density Parameter': '\\Omega = \\frac{\\rho}{\\rho_c}',
    'Friedmann Equation (1)': '\\left(\\frac{\\dot{a}}{a}\\right)^2 = \\frac{8\\pi G}{3}\\rho - \\frac{k c^2}{a^2}',
    'Friedmann Equation (2)': '\\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}\\left(\\rho + \\frac{3p}{c^2}\\right)',
    'Deceleration Parameter': 'q = -\\frac{a\\ddot{a}}{\\dot{a}^2}',
    'Age of Universe (approx)': 't_0 = \\frac{1}{H_0}',
    'Comoving Distance': 'D_C = c \\int_0^z \\frac{dz\'}{H(z\')}',
    'Luminosity Distance': 'D_L = (1+z) D_C',
    'Angular Diameter Distance': 'D_A = \\frac{D_C}{1+z}',
    // General Relativity & Black Holes
    'Schwarzschild Radius': 'r_s = \\frac{2GM}{c^2}',
    'Time Dilation': 't\' = \\frac{t}{\\sqrt{1 - \\frac{v^2}{c^2}}}',
    'Gravitational Time Dilation': 't\' = t\\sqrt{1 - \\frac{2GM}{rc^2}}',
    'Gravitational Redshift': 'z = \\left(1 - \\frac{2GM}{rc^2}\\right)^{-1/2} - 1',
    'Escape Energy': 'E = \\frac{1}{2}mv_{esc}^2',
    'Einstein Field Equation': 'R_{\\mu\\nu} - \\frac{1}{2}Rg_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}',
    'Deflection of Light': '\\Delta\\phi = \\frac{4GM}{c^2 b}',
    'Gravitational Lensing Equation': '\\theta - \\theta_S = \\frac{D_{LS}}{D_S}\\frac{4GM}{c^2 D_L\\theta}',
    // Cosmological Observations
    'Redshift': 'z = \\frac{\\lambda_{obs} - \\lambda_{emit}}{\\lambda_{emit}}',
    'Cosmological Redshift Relation': '1 + z = \\frac{a_0}{a}',
    'Distance Modulus': 'm - M = 5\\log_{10}(D_L) - 5',
    'Lookback Time': 't_L = \\int_0^z \\frac{dz\'}{(1+z\')H(z\')}',
    'Cosmic Microwave Background Temp': 'T = \\frac{T_0}{1 + z}',
    'Cosmic Expansion': 'v = \\dot{a}r',
    'Energy Density (Radiation)': '\\rho_r = aT^4',
    'Dark Energy Equation of State': 'p = w\\rho c^2',
    // Miscellaneous Astronomy
    'Parallax Equation': 'd = \\frac{1}{p}',
    'Proper Motion Velocity': 'v_t = 4.74\\,\\mu\\,d',
    'Bolometric Magnitude': 'M_{bol} = -2.5\\log_{10}\\left(\\frac{L}{L_0}\\right)',
    'Spectral Radiance': 'L = \\frac{E}{A\\,t\\,\\Omega\\,\\lambda}',
    'Mass Function (Binary Stars)': 'f(M) = \\frac{(M_2\\sin i)^3}{(M_1+M_2)^2} = \\frac{PK^3}{2\\pi G}',
    'Radial Velocity': 'v_r = c\\,\\frac{\\Delta \\lambda}{\\lambda_0}'
  },
  finance: {
    'Compound Interest': 'A = P(1 + \\frac{r}{n})^{nt}',
    'Present Value': 'PV = \\frac{FV}{(1+r)^n}',
    'Black-Scholes': '\\frac{\\partial V}{\\partial t} + \\frac{1}{2}\\sigma^2 S^2 \\frac{\\partial^2 V}{\\partial S^2} + rS \\frac{\\partial V}{\\partial S} - rV = 0',
    'Capital Asset Pricing': 'E(R_i) = R_f + \\beta_i (E(R_m) - R_f)',
    'Option Pricing': 'C = S N(d_1) - K e^{-rT} N(d_2)',
    'Portfolio Variance': '\\sigma_p^2 = \\sum_{i=1}^n \\sum_{j=1}^n w_i w_j \\sigma_i \\sigma_j \\rho_{ij}',
    'Value at Risk': 'VaR = \\mu - z_{\\alpha} \\sigma',
  },
};
export const symbolCategories: Record<string, string[]> = {
  'Basic Operators': [
    '+', '-', '\\times', '\\div', '\\pm', '\\mp', '\\cdot', '\\ast',
    '\\star', '\\circ', '\\bullet', '\\oplus', '\\ominus', '\\otimes',
    '\\oslash', '\\odot', '\\dagger', '\\ddagger', '\\amalg', '\\wr',
    '\\boxplus', '\\boxminus', '\\boxtimes', '\\boxdot'
  ],
  'Relations': [
    '=', '\\neq', '\\equiv', '\\sim', '\\simeq', '\\approx', '\\cong',
    '\\propto', '\\asymp', '\\doteq', '\\models', '<', '>', '\\leq',
    '\\geq', '\\ll', '\\gg', '\\prec', '\\succ', '\\preceq', '\\succeq',
    '\\subset', '\\supset', '\\subseteq', '\\supseteq', '\\in', '\\ni',
    '\\notin', '\\parallel', '\\perp', '\\smile', '\\frown', '\\vdash', '\\dashv',
    '\\mid', '\\nmid', '\\parallel', '\\nparallel', '\\shortparallel', '\\nshortparallel'
  ],
  'Greek Letters (Lowercase)': [
    '\\alpha', '\\beta', '\\gamma', '\\delta', '\\epsilon', '\\varepsilon',
    '\\zeta', '\\eta', '\\theta', '\\vartheta', '\\iota', '\\kappa',
    '\\lambda', '\\mu', '\\nu', '\\xi', '\\pi', '\\varpi', '\\rho',
    '\\varrho', '\\sigma', '\\varsigma', '\\tau', '\\phi', '\\varphi',
    '\\chi', '\\psi', '\\omega', '\\digamma', '\\varkappa', '\\varsigma'
  ],
  'Greek Letters (Uppercase)': [
    '\\Gamma', '\\Delta', '\\Theta', '\\Lambda', '\\Xi', '\\Pi',
    '\\Sigma', '\\Upsilon', '\\Phi', '\\Psi', '\\Omega'
  ],
  'Calculus & Analysis': [
    '\\int', '\\iint', '\\iiint', '\\oint',
    '\\sum', '\\prod', '\\coprod', '\\bigcup', '\\bigcap', '\\bigsqcup',
    '\\bigvee', '\\bigwedge', '\\bigodot', '\\bigoplus', '\\bigotimes',
    '\\lim', '\\limsup', '\\liminf', '\\sup', '\\inf', '\\max', '\\min',
    '\\argmin', '\\argmax', '\\partial', '\\nabla', '\\Delta', '\\infty',
    '\\prime', '\\backprime', '\\Re', '\\Im', '\\wp'
  ],
  'Functions & Operators': [
    '\\sin', '\\cos', '\\tan', '\\cot', '\\sec', '\\csc',
    '\\sinh', '\\cosh', '\\tanh',
    '\\log', '\\ln', '\\exp',
  ],
  'Arrows': [
    '\\rightarrow', '\\leftarrow', '\\Rightarrow', '\\Leftarrow',
    '\\leftrightarrow', '\\Leftrightarrow', '\\mapsto', '\\to', '\\gets',
    '\\uparrow', '\\downarrow', '\\updownarrow', '\\Uparrow', '\\Downarrow',
    '\\Updownarrow', '\\nearrow', '\\searrow', '\\swarrow', '\\nwarrow',
    '\\hookrightarrow', '\\hookleftarrow', '\\leftharpoonup', '\\rightharpoonup',
    '\\leftharpoondown', '\\rightharpoondown', '\\rightleftharpoons',
    '\\longleftrightarrow', '\\Longleftrightarrow', '\\longrightarrow', '\\longleftarrow'
  ],
  'Set Theory & Number Systems': [
    '\\in', '\\notin', '\\ni', '\\subset', '\\supset', '\\subseteq',
    '\\supseteq', '\\nsubseteq', '\\nsupseteq', '\\subsetneq', '\\supsetneq',
    '\\cup', '\\cap', '\\sqcup', '\\sqcap', '\\setminus', '\\smallsetminus',
    '\\triangle', '\\uplus', '\\bigcirc', '\\odot', '\\ominus',
    '\\emptyset', '\\varnothing', '\\mathbb{R}', '\\mathbb{N}', '\\mathbb{Z}',
    '\\mathbb{Q}', '\\mathbb{C}', '\\mathbb{P}', '\\mathbb{H}', '\\mathbb{A}',
    '\\forall', '\\exists', '\\nexists', '\\complement', '\\aleph', '\\beth'
  ],
  'Logic & Proof': [
    '\\land', '\\lor', '\\neg', '\\lnot', '\\wedge', '\\vee',
    '\\implies', '\\Rightarrow', '\\impliedby', '\\Leftarrow',
    '\\iff', '\\Leftrightarrow', '\\top', '\\bot', '\\vdash',
    '\\dashv', '\\models', '\\therefore', '\\because', '\\square', '\\blacksquare',
    '\\triangle', '\\blacktriangle', '\\diamond', '\\bullet', '\\circ',
    '\\Box', '\\Diamond'
  ],
  'Delimiters & Brackets': [
    '(', ')', '[', ']', '\\{', '\\}', '\\lbrace', '\\rbrace',
    '|', '\\|', '\\vert', '\\Vert', '\\langle', '\\rangle',
    '\\lceil', '\\rceil', '\\lfloor', '\\rfloor',
    '\\ulcorner', '\\urcorner', '\\llcorner', '\\lrcorner',
    '/', '\\backslash', '\\uparrow', '\\downarrow', '\\updownarrow',
    '\\lgroup', '\\rgroup', '\\lmoustache', '\\rmoustache'
  ],
  'Accents & Decorations': [
    '\\hat{a}', '\\bar{a}', '\\tilde{a}', '\\vec{a}', '\\dot{a}', '\\ddot{a}',
    '\\acute{a}', '\\grave{a}', '\\breve{a}', '\\check{a}', '\\mathring{a}',
    '\\widehat{abc}', '\\widetilde{abc}', '\\overleftarrow{abc}',
    '\\overrightarrow{abc}', '\\overleftrightarrow{abc}',
    '\\underline{a}', '\\overline{a}', '\\overbrace{abc}', '\\underbrace{abc}',
    '\\sqrt{a}', '\\sqrt[n]{a}', '\\frac{a}{b}', '\\binom{a}{b}'
  ],
  'Special Symbols & Constants': [
    '\\hbar', '\\ell', '\\Re', '\\Im', '\\wp', '\\nabla', '\\triangle',
    '\\Box', '\\Diamond', '\\angle', '\\measuredangle', '\\sphericalangle',
    '\\perp', '\\parallel', '\\nparallel', '\\shortparallel', '\\nshortparallel',
    '\\ldots', '\\cdots', '\\vdots', '\\ddots',
    '\\aleph', '\\beth', '\\gimel', '\\daleth', '\\Finv', '\\Game',
    '\\S', '\\yen',
    '\\dagger', '\\ddagger', '\\mho', '\\eth', '\\partial', '\\imath', '\\jmath',
    '\\infty', '\\varnothing', '\\exists', '\\forall', '\\neg', '\\flat', '\\natural', '\\sharp'
  ],
  'Quantum & Physics': [
    '\\chi', '\\omega',
  ],
  'Advanced Operations': [
    // Transform Operators
    '\\mathcal{F}', '\\mathcal{L}', '\\mathcal{Z}', '\\mathcal{H}', '\\mathcal{T}',
    '\\mathcal{G}', '\\mathcal{C}', '\\mathcal{D}', '\\mathcal{S}', '\\mathcal{R}',
    // Probability & Expectation
    '\\mathbb{E}', '\\mathbb{V}', '\\mathbb{P}', '\\mathrm{Var}', '\\mathrm{Cov}', '\\mathrm{Corr}',
    '\\sim', '\\propto', '\\mathcal{N}', '\\mathcal{U}', '\\text{Poisson}', '\\text{Bin}', '\\text{Geo}',
    '\\text{Exp}', '\\text{Beta}', '\\Gamma', '\\mathrm{B}', '\\chi^2', '\\mathcal{T}', '\\mathcal{F}',
    // Statistical Symbols
    '\\hat{\\theta}', '\\bar{x}', '\\tilde{x}', '\\mu', '\\sigma', '\\Sigma', '\\rho', '\\lambda',
    '\\theta', '\\phi', '\\psi', '\\omega', '\\alpha', '\\beta', '\\gamma', '\\delta', '\\kappa',
    '\\nu', '\\pi', '\\tau', '\\xi', '\\zeta', '\\eta',
  ],
};
export const matrixTemplates = {
  '2x2 Matrix': '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
  '3x3 Matrix': '\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}',
  '2x2 Determinant': '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}',
  '3x3 Determinant': '\\begin{vmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{vmatrix}',
  'Column Vector': '\\begin{pmatrix} x \\\\ y \\\\ z \\end{pmatrix}',
  'Row Vector': '\\begin{pmatrix} x & y & z \\end{pmatrix}',
  'System of Equations': '\\begin{cases} ax + by = c \\\\ dx + ey = f \\end{cases}',
  'Augmented Matrix': '\\left[\\begin{array}{cc|c} a & b & c \\\\ d & e & f \\end{array}\\right]',
  'Block Matrix': '\\begin{pmatrix} A & B \\\\ C & D \\end{pmatrix}',
  'Identity Matrix': '\\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}',
  'Diagonal Matrix': '\\begin{pmatrix} a & 0 & 0 \\\\ 0 & b & 0 \\\\ 0 & 0 & c \\end{pmatrix}',
  'Jacobian Matrix': '\\begin{pmatrix} \\frac{\\partial f_1}{\\partial x_1} & \\cdots & \\frac{\\partial f_1}{\\partial x_n} \\\\ \\vdots & \\ddots & \\vdots \\\\ \\frac{\\partial f_m}{\\partial x_1} & \\cdots & \\frac{\\partial f_m}{\\partial x_n} \\end{pmatrix}',
  'Hessian Matrix': '\\begin{pmatrix} \\frac{\\partial^2 f}{\\partial x_1^2} & \\cdots & \\frac{\\partial^2 f}{\\partial x_1 \\partial x_n} \\\\ \\vdots & \\ddots & \\vdots \\\\ \\frac{\\partial^2 f}{\\partial x_n \\partial x_1} & \\cdots & \\frac{\\partial^2 f}{\\partial x_n^2} \\end{pmatrix}',
};
export const advancedOperations = {
  'Fourier Transform': '\\mathcal{F}\\{f(t)\\} = \\int_{-\\infty}^{\\infty} f(t) e^{-i\\omega t} dt',
  'Inverse Fourier': '\\mathcal{F}^{-1}\\{F(\\omega)\\} = \\frac{1}{2\\pi} \\int_{-\\infty}^{\\infty} F(\\omega) e^{i\\omega t} d\\omega',
  'Laplace Transform': '\\mathcal{L}\\{f(t)\\} = \\int_0^\\infty f(t) e^{-st} dt',
  'Inverse Laplace': '\\mathcal{L}^{-1}\\{F(s)\\} = \\frac{1}{2\\pi i} \\lim_{T\\to\\infty} \\int_{\\gamma-iT}^{\\gamma+iT} F(s) e^{st} ds',
  'Z-Transform': '\\mathcal{Z}\\{x[n]\\} = \\sum_{n=-\\infty}^{\\infty} x[n] z^{-n}',
  'Convolution': '(f * g)(t) = \\int_{-\\infty}^{\\infty} f(\\tau) g(t-\\tau) d\\tau',
  'Correlation': '(f \\star g)(t) = \\int_{-\\infty}^{\\infty} f^*(\\tau) g(t+\\tau) d\\tau',
  'Autocorrelation': 'R_{ff}(\\tau) = \\int_{-\\infty}^{\\infty} f^*(t) f(t+\\tau) dt',
  'Expected Value': '\\mathbb{E}[X] = \\int_{-\\infty}^{\\infty} x f(x) dx',
  'Variance': '\\mathbb{V}[X] = \\mathbb{E}[(X-\\mu)^2]',
  'Covariance': '\\text{Cov}(X,Y) = \\mathbb{E}[(X-\\mu_X)(Y-\\mu_Y)]',
  'Probability': '\\mathbb{P}(A) = \\frac{\\text{Number of favorable outcomes}}{\\text{Total outcomes}}',
  'Normal Distribution': 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}',
  'Poisson Distribution': 'P(X=k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}',
  'Binomial Distribution': 'P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}',
};
const ProfessionalEquationBuilder: React.FC = () => {
  // State declarations
  const [selectedField, setSelectedField] = useState<Field>('mathematics');
  const [latexInput, setLatexInput] = useState<string>('');
  const [currentEquation, setCurrentEquation] = useState<string>('');
  const [copiedFormat, setCopiedFormat] = useState<ExportFormat | ''>('');
  const [citations, setCitations] = useState<string[]>([]);
  const [loadingCitation, setLoadingCitation] = useState<boolean>(false);
  const [citationFormat, setCitationFormat] = useState<CitationFormat>('apa');
  const [equationHistory, setEquationHistory] = useState<EquationHistory[]>([]);
  const [currentEquationInfo, setCurrentEquationInfo] = useState<EquationInfo | null>(null);
  const [similarEquations, setSimilarEquations] = useState<SimilarEquation[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState<boolean>(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState<boolean>(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState<boolean>(false);
  const [previewExpanded, setPreviewExpanded] = useState<boolean>(false);
  const [activeAITab, setActiveAITab] = useState<'info' | 'citations' | 'history' | 'similar' | 'analysis' | 'plot'>('info');
  const [activeLeftTab, setActiveLeftTab] = useState<'symbols' | 'templates' | 'shortcuts' | 'matrices' | 'operations'>('symbols');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExportingImage, setIsExportingImage] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [mathJaxLoaded, setMathJaxLoaded] = useState<boolean>(false);
  const [equationAnalysis, setEquationAnalysis] = useState<string>('');
  const [loadingAnalysis, setLoadingAnalysis] = useState<boolean>(false);
  const [plotData, setPlotData] = useState<any>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [equationName, setEquationName] = useState('');
  const [equationDescription, setEquationDescription] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [plotConfig, setPlotConfig] = useState<PlotConfig>({
    type: '2d',
    xMin: -10,
    xMax: 10,
    yMin: -10,
    yMax: 10,
    step: 0.1,
    showGrid: true,
    showLegend: true,
    color: '#3b82f6'
  });
  const [isPlotting, setIsPlotting] = useState<boolean>(false);
  const [plotError, setPlotError] = useState<string>('');
  const [activePreviewTab, setActivePreviewTab] = useState<'equation' | 'plot'>('equation');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const previewRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Initialize Gemini AI
  const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
  const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;
  // Handler functions
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };
  const handlePublish = async () => {
    if (!auth.currentUser) {
      setPublishError('Please log in to publish an equation.');
      return;
    }
    if (!currentEquation.trim() || !equationName.trim()) {
      setPublishError('Equation name and content are required.');
      return;
    }
    setIsPublishing(true);
    setPublishError(null);
    try {
      const equationData = {
        latex: currentEquation,
        name: equationName,
        description: equationDescription || 'No description',
        field: selectedField,
        userId: auth.currentUser.uid,
        username: auth.currentUser.displayName || 'Anonymous',
        userEmail: auth.currentUser.email || '',
        timestamp: new Date(),
        upvotes: 0,
        upvotedBy: [],
        views: 0,
        tags: [],
      };
      await setDoc(doc(collection(db, 'publicEquations'), Date.now().toString()), equationData);
   
      setShowPublishModal(false);
      setEquationName('');
      setEquationDescription('');
      navigate('/gallery');
    } catch (error) {
      console.error('Publish error:', error);
      setPublishError('Failed to publish. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };
  const handleShare = () => {
    if (!currentEquation) return;
    const encodedEquation = encodeURIComponent(currentEquation);
    const shareUrl = `${window.location.origin}/?equation=${encodedEquation}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };
  // Save equation history to Firestore
  const saveEquationHistory = async (historyEntry: EquationHistory) => {
  const user = auth.currentUser;
  if (user) {
    try {
      const userDocRef = doc(db, 'equationHistory', user.uid);
      const userDoc = await getDoc(userDocRef);
      const currentHistory = userDoc.exists() ? userDoc.data().history || [] : [];
      // Ensure timestamp is properly formatted
      const entryWithProperTimestamp = {
        ...historyEntry,
        timestamp: historyEntry.timestamp instanceof Date ?
          historyEntry.timestamp : new Date()
      };
      const updatedHistory = [entryWithProperTimestamp, ...currentHistory].slice(0, 20);
      await setDoc(userDocRef, { history: updatedHistory }, { merge: true });
    } catch (error) {
      console.error('Error saving equation history:', error);
    }
  }
};
  // Load equation history from Firestore
  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const userDocRef = doc(db, 'equationHistory', user.uid);
      const unsubscribe = onSnapshot(userDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setEquationHistory(data.history || []);
          } else {
            setEquationHistory([]);
          }
        },
        (error) => {
          console.error('Error fetching history:', error);
          setEquationHistory([]);
        }
      );
      return () => unsubscribe();
    }
  }, []);
  // Load equation from URL params
  useEffect(() => {
    const equation = searchParams.get('equation');
    if (equation) {
      const decodedEquation = decodeURIComponent(equation);
      setLatexInput(decodedEquation);
      setCurrentEquation(decodedEquation);
    }
  }, [searchParams]);
  // Generate plot data from equation
  const generatePlotData = async (equation: string) => {
    if (!equation.trim()) return null;
 
    setIsPlotting(true);
    setPlotError('');
 
    try {
      // Extract variables and create a plottable function
      const cleanEquation = equation
        .replace(/\\/g, '')
        .replace(/\{/g, '(')
        .replace(/\}/g, ')')
        .replace(/\^/g, '**')
        .replace(/\\frac{([^}]*)}{([^}]*)}/g, '($1)/($2)')
        .replace(/\\sqrt{([^}]*)}/g, 'sqrt($1)')
        .replace(/\\sqrt\[([^}]*)\]{([^}]*)}/g, '($2)**(1/($1))')
        .replace(/\\sin/g, 'sin')
        .replace(/\\cos/g, 'cos')
        .replace(/\\tan/g, 'tan')
        .replace(/\\log/g, 'log')
        .replace(/\\ln/g, 'log')
        .replace(/\\exp/g, 'exp');
   
      const { xMin, xMax, step } = plotConfig;
      const labels = [];
      const data = [];
   
      for (let x = xMin; x <= xMax; x += step) {
        try {
          // Replace variables with current x value
          let expression = cleanEquation
            .replace(/x/g, `(${x})`)
            .replace(/y/g, `(${x})`);
       
          // Evaluate the expression
          const result = math.evaluate(expression);
          labels.push(parseFloat(x.toFixed(2)));
          data.push(typeof result === 'number' ? result : NaN);
        } catch (error) {
          labels.push(parseFloat(x.toFixed(2)));
          data.push(NaN);
        }
      }
   
      const chartData = {
        labels,
        datasets: [
          {
            label: `f(x) = ${equation}`,
            data,
            borderColor: plotConfig.color,
            backgroundColor: `${plotConfig.color}20`,
            borderWidth: 3,
            fill: false,
            tension: 0.1,
            pointRadius: 0,
          },
        ],
      };
   
      setPlotData(chartData);
      return chartData;
    } catch (error) {
      console.error('Error generating plot:', error);
      setPlotError('Unable to generate plot for this equation. Try simplifying or using different variables.');
      return null;
    } finally {
      setIsPlotting(false);
    }
  };
  const generateCitations = async (equation: string): Promise<string[]> => {
    if (!equation.trim() || equation.length < 3) return [];
    if (!genAI) {
      return ['Gemini API key not configured. Please set REACT_APP_GEMINI_API_KEY.'];
    }
 
    setLoadingCitation(true);
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const prompt = `
As an academic citation expert, please provide accurate citations for the mathematical equation: "${equation}"
Requirements:
1. Identify the equation and its significance
2. Provide 8-12 most relevant and historically important citations (aim for at least 10)
3. Format in ${citationFormat.toUpperCase()} style
4. Include original discoverer/creator if known
5. Include key papers that developed or applied this equation
6. Include foundational textbook references
7. Include recent significant applications or extensions
Format your response as a JSON array of citation strings:
["citation1", "citation2", "citation3"]
Example for E=mc²:
["Einstein, A. (1905). Does the inertia of a body depend upon its energy content? Annalen der Physik, 17(10), 639-641.", "Einstein, A. (1905). Zur Elektrodynamik bewegter Körper. Annalen der Physik, 17(10), 891-921."]
      `;
      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();
      try {
        let cleanText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const citationArray = JSON.parse(cleanText);
        return Array.isArray(citationArray) ? citationArray : [responseText];
      } catch (parseError) {
        const citations = responseText
          .split('\n')
          .filter((line: string) => line.trim().length > 10)
          .map((line: string) => line.replace(/^\d+\.\s*/, '').replace(/^[-*]\s*/, '').trim())
          .filter((line: string) => line.length > 0);
        return citations.length > 0 ? citations : ['No valid citations found'];
      }
    } catch (error) {
      console.error('Error generating citations:', error);
      return [`Error: ${error instanceof Error ? error.message : 'Unable to generate citations'}`];
    } finally {
      setLoadingCitation(false);
    }
  };
  const recognizeEquation = async (equation: string): Promise<EquationInfo> => {
    if (!equation.trim() || equation.length < 3) {
      return {
        name: 'Custom Equation',
        field: 'mathematics',
        description: 'User-defined mathematical expression',
        complexity: 'basic',
        variables: ['x']
      };
    }
    if (!genAI) {
      return {
        name: 'Custom Equation',
        field: 'mathematics',
        description: 'User-defined expression (API key required)',
        complexity: 'basic',
        variables: ['x']
      };
    }
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const prompt = `
Analyze this mathematical equation: "${equation}"
Provide JSON response:
{
  "name": "Official name of the equation/formula",
  "field": "Primary mathematical field",
  "description": "Brief explanation of meaning and usage",
  "complexity": "basic/intermediate/advanced",
  "variables": ["array of variables used"]
}
    `;
    try {
      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();
      try {
        const cleanText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleanText);
        return {
          name: parsed.name || 'Custom Equation',
          field: parsed.field || 'mathematics',
          description: parsed.description || 'User-defined expression',
          complexity: parsed.complexity || 'basic',
          variables: parsed.variables || ['x']
        };
      } catch {
        return {
          name: 'Custom Equation',
          field: 'mathematics',
          description: 'User-defined expression',
          complexity: 'basic',
          variables: ['x']
        };
      }
    } catch {
      return {
        name: 'Custom Equation',
        field: 'mathematics',
        description: 'User-defined expression',
        complexity: 'basic',
        variables: ['x']
      };
    }
  };
  const findSimilarEquations = async (equation: string): Promise<SimilarEquation[]> => {
    if (!equation.trim() || equation.length < 3) return [];
    if (!genAI) return [];
 
    setLoadingSimilar(true);
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const prompt = `
Find 4-6 similar equations to "${equation}" across different mathematical fields.
Provide variations, generalizations, and related equations.
Format as JSON array of objects:
[
  {
    "name": "Equation name",
    "field": "Mathematical field",
    "latex": "LaTeX code",
    "description": "Brief description of relationship and application",
    "similarity": 0.85
  }
]
      `;
      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();
      try {
        const cleanText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleanText);
      } catch {
        return [];
      }
    } catch (error) {
      console.error('Error finding similar equations:', error);
      return [];
    } finally {
      setLoadingSimilar(false);
    }
  };
  const analyzeEquation = async (equation: string): Promise<string> => {
    if (!equation.trim() || equation.length < 3) return '';
    if (!genAI) return 'AI analysis requires API key configuration.';
    setLoadingAnalysis(true);
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const prompt = `
Provide a comprehensive mathematical analysis of this equation: "${equation}"
Include the following sections:
1. Mathematical Properties and Characteristics
2. Domain and Range Considerations
3. Special Cases and Simplifications
4. Real-World Applications
5. Computational Complexity
6. Related Mathematical Concepts
IMPORTANT FORMATTING RULES:
- Use plain text only, NO markdown symbols
- Use section headings followed by a colon
- Use numbered lists (1., 2., 3.) for points under each section
- Do NOT use asterisks (*), underscores (_), or other markdown symbols
- Separate sections with a blank line
- Keep the language clear and professional
Example format:
Mathematical Properties and Characteristics:
1. The equation exhibits linearity.
2. It satisfies the commutative property.
Domain and Range Considerations:
1. Domain encompasses all real numbers.
2. Range is restricted to non-negative values.
    `;
      const result = await model.generateContent(prompt);
      const analysisText = result.response.text();
   
      // Clean up any remaining markdown symbols
      const cleanedText = analysisText
        .replace(/\*\*/g, '') // Remove bold markers
        .replace(/\*/g, '') // Remove italic markers
        .replace(/__/g, '') // Remove underline markers
        .replace(/_/g, '') // Remove single underscores
        .replace(/#{1,6}\s/g, '') // Remove markdown headers
        .trim();
   
      return cleanedText;
    } catch (error) {
      console.error('Error analyzing equation:', error);
      return `Analysis error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    } finally {
      setLoadingAnalysis(false);
    }
  };
  useEffect(() => {
    let isMounted = true;
 
    const generateForEquation = async () => {
      if (currentEquation.trim().length > 5) {
        try {
          const [newCitations, equationInfo, similar, analysis, plotData] = await Promise.all([
            generateCitations(currentEquation),
            recognizeEquation(currentEquation),
            findSimilarEquations(currentEquation),
            analyzeEquation(currentEquation),
            generatePlotData(currentEquation),
          ]);
       
          if (isMounted) {
            setCitations(newCitations);
            setCurrentEquationInfo(equationInfo);
            setSimilarEquations(similar);
            setEquationAnalysis(analysis);
            setPlotData(plotData);
         
            const newEntry: EquationHistory = {
              equation: currentEquation,
              citations: newCitations,
              timestamp: new Date(),
              plotData: plotData,
            };
            setEquationHistory((prev) => [newEntry, ...prev].slice(0, 15));
            saveEquationHistory(newEntry);
          }
        } catch (error) {
          console.error('Error generating AI insights:', error);
        }
      } else {
        if (isMounted) {
          setCitations([]);
          setCurrentEquationInfo(null);
          setSimilarEquations([]);
          setEquationAnalysis('');
          setPlotData(null);
          setPlotError('');
        }
      }
    };
    const timeoutId = setTimeout(generateForEquation, 2000);
    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [currentEquation, citationFormat]);
  const clearEquation = () => {
    setLatexInput('');
    setCurrentEquation('');
    setCitations([]);
    setCurrentEquationInfo(null);
    setSimilarEquations([]);
    setEquationAnalysis('');
    setPlotData(null);
    setPlotError('');
  };
  const copyToClipboard = async (format: ExportFormat) => {
    let content = '';
    switch (format) {
      case 'latex':
        content = currentEquation;
        break;
      case 'plain':
        // Attempt to render a plain text approximation using mathjs
        try {
          const node = math.parse(currentEquation.replace(/\\[^ ]+/g, '')); // Simple strip for plain
          content = math.format(node, { precision: 3 });
        } catch {
          content = currentEquation.replace(/\\[a-z]+/g, '');
        }
        break;
      case 'html':
        content = `<div>$$${currentEquation}$$</div>`;
        break;
      case 'word':
        content = currentEquation;
        break;
    }
    await navigator.clipboard.writeText(content);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(''), 2000);
  };
  const downloadEquation = (format: ExportFormat) => {
    let content = '';
    let filename = '';
    let mimeType = 'text/plain';
    switch (format) {
      case 'latex':
        content = `\\documentclass{article}\n\\begin{document}\n$$${currentEquation}$$\n\\end{document}`;
        filename = 'equation.tex';
        break;
      case 'html':
        content = `<!DOCTYPE html><html><head><script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script></head><body><div>$$${currentEquation}$$</div></body></html>`;
        filename = 'equation.html';
        mimeType = 'text/html';
        break;
      default:
        content = currentEquation;
        filename = 'equation.txt';
    }
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportAsImage = async () => {
    if (!previewRef.current || !currentEquation) return;
    setIsExportingImage(true);
    try {
      // Create a temporary container for better rendering
      const tempContainer = document.createElement('div');
      tempContainer.style.cssText = `
        position: fixed;
        left: -9999px;
        top: -9999px;
        background: white;
        padding: 40px;
        border-radius: 12px;
        font-size: 2rem;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 400px;
        min-height: 200px;
      `;
   
      // Copy the equation content
      tempContainer.innerHTML = previewRef.current.innerHTML;
   
      // Add to DOM temporarily
      document.body.appendChild(tempContainer);
      // Wait for MathJax to render if needed
      if (window.MathJax?.typesetPromise) {
        await window.MathJax.typesetPromise([tempContainer]);
      }
      // Additional delay to ensure rendering is complete
      await new Promise(resolve => setTimeout(resolve, 1000)); // Increased delay for better rendering
      const canvas = await html2canvas(tempContainer, {
        backgroundColor: '#ffffff',
        scale: 4, // Higher scale for better quality
        logging: false,
        useCORS: true,
        allowTaint: true,
        width: tempContainer.scrollWidth,
        height: tempContainer.scrollHeight,
        onclone: (clonedDoc) => {
          // Ensure MathJax renders in the cloned document
          const clonedContainer = clonedDoc.querySelector('div');
          if (clonedContainer) {
            clonedContainer.style.cssText = tempContainer.style.cssText;
          }
        }
      });
      // Clean up temporary container
      document.body.removeChild(tempContainer);
      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `equation-${Date.now()}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
        setIsExportingImage(false);
      }, 'image/png', 1.0); // Maximum quality
    } catch (error) {
      console.error('Error exporting image:', error);
      setIsExportingImage(false);
    }
  };
  // MathJax loading effect
  useEffect(() => {
    // Check if MathJax is already loaded
    if (window.MathJax) {
      setMathJaxLoaded(true);
      return;
    }
    // Configure MathJax before loading the script
    window.MathJax = {
      tex: {
        inlineMath: [['$', '$'], ['\\(', '\\)']],
        displayMath: [['$$', '$$'], ['\\[', '\\]']],
        macros: {
          argmin: '\\operatorname*{argmin}',
          argmax: '\\operatorname*{argmax}',
          grad: '\\nabla',
          curl: '\\nabla\\times',
          div: '\\nabla\\cdot',
          laplacian: '\\nabla^2',
          RR: '\\mathbb{R}',
          NN: '\\mathbb{N}',
          ZZ: '\\mathbb{Z}',
          QQ: '\\mathbb{Q}',
          CC: '\\mathbb{C}',
          PP: '\\mathbb{P}',
          HH: '\\mathbb{H}',
          dd: '\\mathrm{d}',
          ee: '\\mathrm{e}',
          ii: '\\mathrm{i}',
          jj: '\\mathrm{j}',
          tr: '\\operatorname{tr}',
          rank: '\\operatorname{rank}',
          det: '\\det',
          dim: '\\dim',
          ker: '\\ker',
          coker: '\\operatorname{coker}',
          im: '\\operatorname{im}',
          Re: '\\operatorname{Re}',
          Im: '\\operatorname{Im}',
          Res: '\\operatorname{Res}',
          sgn: '\\operatorname{sgn}',
          diag: '\\operatorname{diag}',
          span: '\\operatorname{span}',
          vol: '\\operatorname{vol}',
          area: '\\operatorname{area}',
          lcm: '\\operatorname{lcm}',
          gcd: '\\operatorname{gcd}',
        },
      },
      startup: {
        ready: () => {
          if (window.MathJax.startup?.defaultReady) {
            window.MathJax.startup.defaultReady();
          }
          setMathJaxLoaded(true);
          console.log('✅ MathJax loaded and ready');
        },
      },
    };
    // Load MathJax script dynamically only if not already present
    if (!document.querySelector('script[src*="mathjax"]')) {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js";
      script.async = true;
      script.onload = () => console.log("MathJax loaded successfully");
      script.onerror = () => {
        console.error("❌ Failed to load MathJax");
        setMathJaxLoaded(false);
      };
      document.head.appendChild(script);
    }
    return () => {
      // No cleanup for script - keep MathJax loaded globally for SPA navigation
    };
  }, []);
  // Typeset MathJax when components update
  useEffect(() => {
    if (!mathJaxLoaded || !window.MathJax?.typesetPromise) return;
    const timer = setTimeout(() => {
      const elements = [];
      if (previewRef.current) elements.push(previewRef.current);
      if (elements.length > 0) {
        if (window.MathJax.typesetClear) {
          window.MathJax.typesetClear(elements);
        }
        window.MathJax.typesetPromise(elements).catch((err: any) => {
          console.error('MathJax rendering error:', err);
        });
      }
    }, 100); // Added small delay for better rendering stability
    return () => clearTimeout(timer);
  }, [currentEquation, mathJaxLoaded]);
  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <EquationHeader
        selectedField={selectedField}
        onFieldChange={setSelectedField}
        onLogout={handleLogout}
        onNavigateToGallery={() => navigate('/gallery')}
        onNavigateToPlans={() => navigate('/plans')}
      />
      <div className="flex flex-1 overflow-hidden">
        <ToolsSidebar
          collapsed={leftSidebarCollapsed}
          onToggleCollapse={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
          activeTab={activeLeftTab}
          onTabChange={setActiveLeftTab}
          selectedField={selectedField}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onInsertSymbol={(symbol) => {
            const textarea = textareaRef.current;
            if (!textarea) return;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const text = latexInput;
            const before = text.substring(0, start);
            const after = text.substring(end);
            const newValue = before + symbol + ' ' + after;
            setLatexInput(newValue);
            setCurrentEquation(newValue);
            setTimeout(() => {
              const newPos = start + symbol.length + 1;
              textarea.setSelectionRange(newPos, newPos);
            }, 0);
          }}
          onLoadTemplate={(template) => {
            setLatexInput(template);
            setCurrentEquation(template);
          }}
          onInsertMatrix={(template) => {
            const textarea = textareaRef.current;
            if (!textarea) return;
            const start = textarea.selectionStart;
            const text = latexInput;
            const newValue = text.substring(0, start) + template + text.substring(start);
            setLatexInput(newValue);
            setCurrentEquation(newValue);
            setTimeout(() => {
              const newPos = start + template.length;
              textarea.setSelectionRange(newPos, newPos);
            }, 0);
          }}
          onInsertOperation={(operation) => {
            const textarea = textareaRef.current;
            if (!textarea) return;
            const start = textarea.selectionStart;
            const text = latexInput;
            const newValue = text.substring(0, start) + operation + text.substring(start);
            setLatexInput(newValue);
            setCurrentEquation(newValue);
            setTimeout(() => {
              const newPos = start + operation.length;
              textarea.setSelectionRange(newPos, newPos);
            }, 0);
          }}
        />
        {leftSidebarCollapsed && (
          <button
            onClick={() => setLeftSidebarCollapsed(false)}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-white border border-slate-200 rounded-r-lg p-2 shadow-lg hover:bg-slate-50 z-10"
          >
            <Menu className="w-4 h-4 text-slate-600" />
          </button>
        )}
        <EquationEditor
          latexInput={latexInput}
          onLatexChange={(value) => {
            setLatexInput(value);
            setCurrentEquation(value);
          }}
          currentEquation={currentEquation}
          textareaRef={textareaRef}
          previewRef={previewRef}
          previewExpanded={previewExpanded}
          onPreviewExpandedChange={setPreviewExpanded}
          activePreviewTab={activePreviewTab}
          onPreviewTabChange={setActivePreviewTab}
          plotData={plotData}
          isPlotting={isPlotting}
          plotError={plotError}
          plotConfig={plotConfig}
          onPlotConfigChange={setPlotConfig}
          onRegeneratePlot={() => generatePlotData(currentEquation)}
          onClearEquation={clearEquation}
          onCopyToClipboard={copyToClipboard}
          onDownloadEquation={downloadEquation}
          onExportAsImage={exportAsImage}
          onShare={handleShare}
          onShowPublishModal={() => setShowPublishModal(true)}
          copiedFormat={copiedFormat}
          copiedLink={copiedLink}
          isExportingImage={isExportingImage}
        />
        <AISidebar
          collapsed={rightSidebarCollapsed}
          onToggleCollapse={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
          activeTab={activeAITab}
          onTabChange={setActiveAITab}
          currentEquationInfo={currentEquationInfo}
          citations={citations}
          loadingCitation={loadingCitation}
          citationFormat={citationFormat}
          onCitationFormatChange={setCitationFormat}
          similarEquations={similarEquations}
          loadingSimilar={loadingSimilar}
          equationAnalysis={equationAnalysis}
          loadingAnalysis={loadingAnalysis}
          equationHistory={equationHistory}
          plotConfig={plotConfig}
          onPlotConfigChange={setPlotConfig}
          isPlotting={isPlotting}
          onRegeneratePlot={() => generatePlotData(currentEquation)}
          onUseSimilarEquation={(latex) => {
            setLatexInput(latex);
            setCurrentEquation(latex);
          }}
        />
        {rightSidebarCollapsed && (
          <button
            onClick={() => setRightSidebarCollapsed(false)}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-slate-200 rounded-l-lg p-2 shadow-lg hover:bg-slate-50 z-10"
          >
            <Zap className="w-4 h-4 text-indigo-600" />
          </button>
        )}
      </div>
      <PublishModal
        show={showPublishModal}
        onClose={() => {
          setShowPublishModal(false);
          setPublishError(null);
        }}
        currentEquation={currentEquation}
        equationName={equationName}
        onEquationNameChange={setEquationName}
        equationDescription={equationDescription}
        onEquationDescriptionChange={setEquationDescription}
        selectedField={selectedField}
        isPublishing={isPublishing}
        publishError={publishError}
        onPublish={handlePublish}
      />
    </div>
  );
};
export default ProfessionalEquationBuilder;