export type Language = 'en' | 'zh';

export interface Chapter {
  id: string;
  title: { en: string; zh: string };
  keyPoints: { en: string; zh: string };
  isLocked: boolean;
  isCompleted: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Example {
  title: string;
  content: string;
}

export interface KeyPointSection {
  title: string;
  explanation: string;
  example: Example;
}

export interface TopicContent {
  intro: string; // Brief intro to the chapter
  keyPoints: KeyPointSection[];
  realWorldApplication: string;
  quiz: QuizQuestion[];
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface QuizRecord {
  chapterId: string;
  chapterTitle: string;
  score: number;
  totalQuestions: number;
  passed: boolean;
  timestamp: number; // Date.now()
}

export interface User {
  email: string;
  isAdmin: boolean;
  createdAt: number;
}

// Full chapter list based on Rusczyk's Prealgebra
export const INITIAL_CHAPTERS: Chapter[] = [
  {
    id: 'prop-arithmetic',
    title: { en: '1. Properties of Arithmetic', zh: '1. 算术的性质' },
    keyPoints: { 
      en: 'Commutative, Associative, and Distributive laws.', 
      zh: '交换律、结合律和分配律。' 
    },
    isLocked: false,
    isCompleted: false,
  },
  {
    id: 'exponents',
    title: { en: '2. Exponents', zh: '2. 指数' },
    keyPoints: { en: 'Understanding powers, squares, and cubes.', zh: '理解幂、平方和立方。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'number-theory',
    title: { en: '3. Number Theory', zh: '3. 数论' },
    keyPoints: { en: 'Primes, Divisibility, Multiples, and Factors.', zh: '质数、整除性、倍数和因数。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'fractions',
    title: { en: '4. Fractions', zh: '4. 分数' },
    keyPoints: { en: 'Operations with fractions, LCM, and GCD.', zh: '分数运算、最小公倍数和最大公约数。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'equations',
    title: { en: '5. Equations and Inequalities', zh: '5. 方程与不等式' },
    keyPoints: { en: 'Solving linear equations and inequalities.', zh: '解一元一次方程和不等式。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'decimals',
    title: { en: '6. Decimals', zh: '6. 小数' },
    keyPoints: { en: 'Decimal arithmetic and converting fractions.', zh: '小数运算及分数转换。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'ratios',
    title: { en: '7. Ratios, Conversions, and Rates', zh: '7. 比率、换算和速率' },
    keyPoints: { en: 'Working with ratios, speed, and unit conversion.', zh: '处理比率、速度和单位换算。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'percents',
    title: { en: '8. Percents', zh: '8. 百分比' },
    keyPoints: { en: 'Percent increase/decrease and interest.', zh: '百分比增减和利息。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'square-roots',
    title: { en: '9. Square Roots', zh: '9. 平方根' },
    keyPoints: { en: 'Understanding radicals and Pythagorean Theorem.', zh: '理解根式和勾股定理。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'angles',
    title: { en: '10. Angles', zh: '10. 角度' },
    keyPoints: { en: 'Parallel lines, transversals, and triangles.', zh: '平行线、截线和三角形。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'perimeter-area',
    title: { en: '11. Perimeter and Area', zh: '11. 周长与面积' },
    keyPoints: { en: 'Measuring basic and complex shapes.', zh: '测量基本图形和组合图形。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'right-triangles',
    title: { en: '12. Right Triangles and Quadrilaterals', zh: '12. 直角三角形与四边形' },
    keyPoints: { en: 'Special triangles and types of quadrilaterals.', zh: '特殊三角形和四边形的类型。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'data-stats',
    title: { en: '13. Data and Statistics', zh: '13. 数据与统计' },
    keyPoints: { en: 'Mean, median, mode, and graphs.', zh: '平均数、中位数、众数和图表。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'counting',
    title: { en: '14. Counting', zh: '14. 计数' },
    keyPoints: { en: 'Permutations and Combinations basics.', zh: '排列组合基础。' },
    isLocked: true,
    isCompleted: false,
  },
  {
    id: 'probability',
    title: { en: '15. Probability', zh: '15. 概率' },
    keyPoints: { en: 'Calculating probability of events.', zh: '计算事件发生的概率。' },
    isLocked: true,
    isCompleted: false,
  }
];