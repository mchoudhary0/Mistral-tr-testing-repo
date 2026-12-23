export type Lesson = {
  id: string;
  title: string;
  topic: string;
  summary: string;
  example: {
    question: string;
    steps: string[];
  };
  practice: {
    question: string;
    acceptedAnswers: string[];
    markScheme: string[];
  };
};

export const lessons: Lesson[] = [
  {
    id: 'linear-equations',
    title: 'Solving linear equations',
    topic: 'Algebra · Equations',
    summary: 'Keep both sides balanced while isolating the unknown.',
    example: {
      question: 'Solve 3x + 7 = 22.',
      steps: [
        'Subtract 7 from both sides: 3x = 15.',
        'Divide both sides by 3: x = 5.'
      ]
    },
    practice: {
      question: 'Solve 5x − 4 = 16.',
      acceptedAnswers: ['x = 4'],
      markScheme: [
        'Add 4 to both sides: 5x = 20.',
        'Divide by 5: x = 4.'
      ]
    }
  },
  {
    id: 'expanding-brackets',
    title: 'Expanding brackets',
    topic: 'Algebra · Expansion',
    summary: 'Multiply every term in one bracket by every term in the other.',
    example: {
      question: 'Expand (x + 3)(x + 5).',
      steps: [
        'Multiply each term in the first bracket by each term in the second.',
        'x² + 5x + 3x + 15',
        'Combine like terms: x² + 8x + 15.'
      ]
    },
    practice: {
      question: 'Expand (x + 2)(x + 4).',
      acceptedAnswers: ['x² + 6x + 8', 'x^2 + 6x + 8'],
      markScheme: [
        'x² + 4x + 2x + 8',
        'Combine like terms: x² + 6x + 8.'
      ]
    }
  },
  {
    id: 'factorising-quadratics',
    title: 'Factorising quadratics',
    topic: 'Algebra · Factorisation',
    summary: 'Find two numbers that match both the coefficient and constant term.',
    example: {
      question: 'Factorise x² + 7x + 12.',
      steps: [
        'Find two numbers that multiply to 12 and add to 7: 3 and 4.',
        'x² + 7x + 12 = (x + 3)(x + 4).'
      ]
    },
    practice: {
      question: 'Factorise x² + 5x + 6.',
      acceptedAnswers: ['(x + 2)(x + 3)', '(x + 3)(x + 2)'],
      markScheme: [
        'The numbers are 2 and 3: 2 × 3 = 6 and 2 + 3 = 5.',
        '(x + 2)(x + 3).'
      ]
    }
  },
  {
    id: 'simultaneous-equations',
    title: 'Simultaneous equations',
    topic: 'Algebra · Systems',
    summary: 'Substitute one equation into the other to find both values.',
    example: {
      question: 'Solve y = 2x + 3 and x + y = 9.',
      steps: [
        'Substitute y = 2x + 3 into x + y = 9: x + 2x + 3 = 9.',
        '3x = 6, so x = 2.',
        'y = 2(2) + 3 = 7.'
      ]
    },
    practice: {
      question: 'Solve y = 3x − 1 and x + y = 11.',
      acceptedAnswers: [
        'x = 3, y = 8',
        'x = 3 and y = 8',
        'y = 8, x = 3',
        'y = 8 and x = 3'
      ],
      markScheme: [
        'Substitute: x + 3x − 1 = 11.',
        '4x = 12, so x = 3.',
        'y = 3(3) − 1 = 8.'
      ]
    }
  },
  {
    id: 'solving-quadratics',
    title: 'Solving quadratic equations',
    topic: 'Algebra · Quadratics',
    summary: 'Factorise first, then use the zero-product property.',
    example: {
      question: 'Solve x² − 5x + 6 = 0.',
      steps: [
        'Factorise: (x − 2)(x − 3) = 0.',
        'So x = 2 or x = 3.'
      ]
    },
    practice: {
      question: 'Solve x² − 7x + 12 = 0.',
      acceptedAnswers: [
        'x = 3 or x = 4',
        'x = 4 or x = 3',
        'x = 3, x = 4',
        'x = 4, x = 3'
      ],
      markScheme: [
        'Factorise: (x − 3)(x − 4) = 0.',
        'So x = 3 or x = 4.'
      ]
    }
  },
  {
    id: 'gradient-of-a-line',
    title: 'Gradient of a line',
    topic: 'Algebra · Graphs',
    summary: 'Calculate gradient as change in y divided by change in x.',
    example: {
      question: 'Find the gradient of the line through (2, 3) and (6, 11).',
      steps: [
        'Gradient = change in y ÷ change in x.',
        '(11 − 3) ÷ (6 − 2) = 8 ÷ 4 = 2.'
      ]
    },
    practice: {
      question: 'Find the gradient of the line through (1, 2) and (5, 10).',
      acceptedAnswers: ['2', 'gradient = 2'],
      markScheme: [
        'Gradient = (10 − 2) ÷ (5 − 1) = 8 ÷ 4 = 2.'
      ]
    }
  }
];
