import React from 'react';
import { useState, useEffect } from 'react';
import '../styles/assessment.css';

const questionBank = {
  'Aptitude Assessment': [
    { q: 'What is 15% of 200?', options: ['20', '25', '30', '35'], answer: 2 },
    { q: 'Find the next number: 2, 4, 8, 16, ?', options: ['24', '28', '32', '36'], answer: 2 },
    { q: 'If 5 pens cost ₹50, what is the cost of 8 pens?', options: ['₹70', '₹75', '₹80', '₹90'], answer: 2 },
    { q: 'What is the average of 10, 20 and 30?', options: ['15', '20', '25', '30'], answer: 1 },
    { q: 'A train travels 60 km in 1 hour. How far in 3 hours?', options: ['120 km', '150 km', '180 km', '200 km'], answer: 2 },
    { q: 'Find the odd one out.', options: ['Apple', 'Mango', 'Carrot', 'Banana'], answer: 2 },
    { q: 'What is 12 × 12?', options: ['124', '144', '132', '154'], answer: 1 },
    { q: 'Complete: 5, 10, 15, 20, ?', options: ['22', '24', '25', '30'], answer: 2 },
    { q: 'If today is Monday, what day will it be after 10 days?', options: ['Wednesday', 'Thursday', 'Friday', 'Saturday'], answer: 1 },
    { q: 'What is 25% of 400?', options: ['50', '75', '100', '125'], answer: 2 },
    { q: 'Which is the smallest number?', options: ['0.5', '0.05', '0.55', '5'], answer: 1 },
    { q: 'A person buys an item for ₹100 and sells it for ₹120. Profit percentage?', options: ['10%', '15%', '20%', '25%'], answer: 2 },
    { q: 'Find the next number: 3, 6, 9, 12, ?', options: ['13', '14', '15', '18'], answer: 2 },
    { q: 'How many sides does a hexagon have?', options: ['5', '6', '7', '8'], answer: 1 },
    { q: 'What is 144 ÷ 12?', options: ['10', '11', '12', '14'], answer: 2 },
    { q: 'If 2 workers finish a task in 6 days, how many worker-days are needed?', options: ['8', '10', '12', '14'], answer: 2 },
    { q: 'Which number is a prime number?', options: ['9', '15', '17', '21'], answer: 2 },
    { q: 'What is the square of 13?', options: ['156', '169', '179', '196'], answer: 1 },
    { q: 'A clock shows 3:00. What is the angle between its hands?', options: ['60°', '90°', '120°', '180°'], answer: 1 },
    { q: 'What is 40% of 150?', options: ['40', '50', '60', '70'], answer: 2 },
  ],

  'Technical Fundamentals': [
    { q: 'Which language is used for web page structure?', options: ['CSS', 'HTML', 'Python', 'SQL'], answer: 1 },
    { q: 'Which data structure follows LIFO?', options: ['Queue', 'Stack', 'Array', 'Tree'], answer: 1 },
    { q: 'Which keyword declares a constant in JavaScript?', options: ['var', 'let', 'const', 'static'], answer: 2 },
    { q: 'What does CPU stand for?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Program Utility', 'Control Processing User'], answer: 0 },
    { q: 'Which SQL command retrieves data?', options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], answer: 2 },
    { q: 'Which protocol is used for secure web browsing?', options: ['HTTP', 'FTP', 'HTTPS', 'SMTP'], answer: 2 },
    { q: 'Which symbol is used for comments in JavaScript (single line)?', options: ['##', '//', '<!--', '**'], answer: 1 },
    { q: 'Which of these is not a programming language?', options: ['Java', 'Python', 'HTML', 'C++'], answer: 2 },
    { q: 'What does RAM stand for?', options: ['Read Access Memory', 'Random Access Memory', 'Run Active Memory', 'Remote Access Module'], answer: 1 },
    { q: 'Which company developed Java?', options: ['Microsoft', 'Sun Microsystems', 'Apple', 'IBM'], answer: 1 },
    { q: 'Which method adds an item to the end of a JavaScript array?', options: ['push()', 'pop()', 'shift()', 'join()'], answer: 0 },
    { q: 'Which CSS property changes text color?', options: ['font-style', 'background', 'color', 'text-size'], answer: 2 },
    { q: 'What is the full form of DBMS?', options: ['Data Backup Management System', 'Database Management System', 'Digital Base Management Software', 'Data Building Management System'], answer: 1 },
    { q: 'Which loop executes at least once?', options: ['for', 'while', 'do-while', 'foreach'], answer: 2 },
    { q: 'Which key uniquely identifies a database record?', options: ['Foreign Key', 'Primary Key', 'Duplicate Key', 'Common Key'], answer: 1 },
    { q: 'What does OOP stand for?', options: ['Object Oriented Programming', 'Online Operating Process', 'Object Order Protocol', 'Open Output Programming'], answer: 0 },
    { q: 'Which Git command downloads a repository?', options: ['git push', 'git clone', 'git commit', 'git merge'], answer: 1 },
    { q: 'Which HTML tag creates a hyperlink?', options: ['<link>', '<href>', '<a>', '<url>'], answer: 2 },
    { q: 'Which operator checks strict equality in JavaScript?', options: ['=', '==', '===', '!='], answer: 2 },
    { q: 'Which of these is an operating system?', options: ['MySQL', 'Linux', 'React', 'Node.js'], answer: 1 },
  ],
};

export default function Assessment({ type, onBack }) {
  const questions = questionBank[type] || questionBank['Aptitude Assessment'];

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(20 * 60);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;

    if (timeLeft <= 0) {
      setSubmitted(true);
      return;
    }

    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, submitted]);

  const score = questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.answer ? 1 : 0),
    0
  );

  const submitTest = () => {
  if (window.confirm('Are you sure you want to submit your assessment?')) {
    const result = {
      type,
      score,
      total: questions.length,
      percentage: Math.round((score / questions.length) * 100),
      date: new Date().toLocaleDateString('en-IN'),
      status: score >= 10 ? 'Passed' : 'Not Passed',
    };

    const oldResults = JSON.parse(
      localStorage.getItem('smart_hire_assessment_results') || '{}'
    );

    const studentKey = localStorage.getItem('smart_hire_session') || 'guest';

    oldResults[studentKey] = [
      ...(oldResults[studentKey] || []),
      result,
    ];

    localStorage.setItem(
      'smart_hire_assessment_results',
      JSON.stringify(oldResults)
    );

    setSubmitted(true);
  }
};
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
  };

  if (submitted) {
    const passed = score >= 10;

    return (
      <div className="assessment-page">
        <div className="assessment-result">
          <div className="result-icon">{passed ? '🏆' : '📘'}</div>
          <span className="assessment-tag">ASSESSMENT COMPLETED</span>
          <h1>{passed ? 'Congratulations!' : 'Keep Practising!'}</h1>
          <p>You have completed {type}.</p>

          <div className="result-score">
            <strong>{score}/{questions.length}</strong>
            <span>Your Score</span>
          </div>

          <h3>{passed ? 'PASS' : 'NOT PASSED'}</h3>
          <p>{Math.round((score / questions.length) * 100)}% marks obtained</p>

          <button className="assessment-primary" onClick={onBack}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="assessment-page">
      <div className="assessment-top">
        <div>
          <span className="assessment-tag">SMART HIRE · ONLINE TEST</span>
          <h1>{type}</h1>
          <p>Answer all questions before the timer ends.</p>
        </div>
        <div className="assessment-timer">
          <span>TIME LEFT</span>
          <strong>{formatTime(timeLeft)}</strong>
        </div>
      </div>

      <div className="assessment-progress">
        <div style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
      </div>

      <div className="assessment-card">
        <div className="question-heading">
          <span>QUESTION {current + 1} OF {questions.length}</span>
          <span>{Object.keys(answers).length} Answered</span>
        </div>

        <h2>{questions[current].q}</h2>

        <div className="assessment-options">
          {questions[current].options.map((option, index) => (
            <button
              key={index}
              className={answers[current] === index ? 'assessment-option selected' : 'assessment-option'}
              onClick={() => setAnswers({ ...answers, [current]: index })}
            >
              <span>{String.fromCharCode(65 + index)}</span>
              {option}
            </button>
          ))}
        </div>

        <div className="assessment-navigation">
          <button
            className="assessment-secondary"
            disabled={current === 0}
            onClick={() => setCurrent(current - 1)}
          >
            Previous
          </button>

          {current < questions.length - 1 ? (
            <button
              className="assessment-primary"
              onClick={() => setCurrent(current + 1)}
            >
              Next Question →
            </button>
          ) : (
            <button className="assessment-primary" onClick={submitTest}>
              Submit Assessment
            </button>
          )}
        </div>
      </div>

      <div className="assessment-question-map">
        <h3>Question Navigator</h3>
        <div>
          {questions.map((_, index) => (
            <button
              key={index}
              className={`${current === index ? 'current' : ''} ${answers[index] !== undefined ? 'answered' : ''}`}
              onClick={() => setCurrent(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <p>Green = Answered · Blue = Current Question</p>
      </div>
    </div>
  );
}
