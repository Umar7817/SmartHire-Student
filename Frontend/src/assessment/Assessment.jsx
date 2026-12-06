
import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase.js';
import '../styles/assessment.css';

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
};

// Supports options stored as strings, arrays of objects, or objects
const normalizeOptions = (options) => {
  if (!options) return [];

  if (Array.isArray(options)) {
    return options.map((option, index) => ({
      key: String.fromCharCode(65 + index),
      text:
        typeof option === 'object' && option !== null
          ? String(option.text || option.label || '')
          : String(option),
    }));
  }

  if (typeof options === 'object') {
    return Object.entries(options).map(([key, value]) => ({
      key,
      text:
        typeof value === 'object' && value !== null
          ? String(value.text || value.label || '')
          : String(value),
    }));
  }

  return [];
};

export default function Assessment({ assessment, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [attemptId, setAttemptId] = useState(null);
  const [remainingTime, setRemainingTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const saveQueueRef = useRef(Promise.resolve());
  const submittedRef = useRef(false);

  // Activity logging
  const logActivity = async (eventType, details = {}) => {
    if (!attemptId) return;

    const { error } = await supabase.rpc('log_assessment_activity', {
      p_attempt_id: attemptId,
      p_event_type: eventType,
      p_event_details: details,
    });

    if (error) {
      console.error('Activity log error:', error.message);
    }
  };

  // Load assessment and questions from Supabase
  useEffect(() => {
    let cancelled = false;

    const loadAssessment = async () => {
      try {
        setLoading(true);
        setError('');

        if (!assessment?.id) {
          throw new Error('Assessment details not found.');
        }

        const { data: newAttemptId, error: startError } =
          await supabase.rpc('start_assessment', {
            p_assessment_id: assessment.id,
          });

        if (startError) throw startError;

        if (!newAttemptId) {
          throw new Error('Could not start assessment.');
        }

        const { data: attempt, error: attemptError } = await supabase
          .from('assessment_attempts')
          .select('started_at')
          .eq('id', newAttemptId)
          .single();

        if (attemptError) throw attemptError;

        const { data: questionData, error: questionError } =
          await supabase.rpc('get_assessment_questions', {
            p_attempt_id: newAttemptId,
          });

        if (questionError) throw questionError;

        if (!questionData || questionData.length === 0) {
          throw new Error('No questions found in this assessment.');
        }

        if (cancelled) return;

        setAttemptId(newAttemptId);
        setQuestions(questionData);

        const duration = Number(assessment.duration_minutes || 30);
        const startedAt = new Date(attempt.started_at).getTime();
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);

        setRemainingTime(
          Math.max(0, duration * 60 - elapsed)
        );

        const { error: logError } = await supabase.rpc(
          'log_assessment_activity',
          {
            p_attempt_id: newAttemptId,
            p_event_type: 'assessment_started',
            p_event_details: {},
          }
        );

        if (logError) {
          console.error('Start log error:', logError.message);
        }
      } catch (err) {
        console.error('Assessment loading error:', err);

        if (!cancelled) {
          setError(err.message || 'Unable to load assessment.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAssessment();

    return () => {
      cancelled = true;
    };
  }, [assessment?.id]);

  // Save answers to Supabase
  const saveAnswer = (questionId, selectedAnswer) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: selectedAnswer,
    }));

    const saveOperation = async () => {
      const { error } = await supabase.rpc('save_assessment_answer', {
        p_attempt_id: attemptId,
        p_question_id: questionId,
        p_selected_answer: selectedAnswer,
      });

      if (error) {
        console.error('Answer save error:', error.message);
        setError('Answer save nahi hua. Please try selecting again.');
        throw error;
      }

      setError('');
    };

    saveQueueRef.current = saveQueueRef.current
      .catch(() => {})
      .then(saveOperation);
  };

  // Submit assessment
  const submitAssessment = async (automatic = false) => {
    if (submittedRef.current || !attemptId) return;

    if (!automatic) {
      const confirmed = window.confirm(
        'Are you sure you want to submit your assessment?'
      );

      if (!confirmed) return;
    }

    submittedRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      // Wait for pending answer saves
      await saveQueueRef.current;

      // Log before marking attempt submitted
      await logActivity('assessment_submitted', {
        automatic,
      });

      const { data, error: submitError } = await supabase.rpc(
        'submit_assessment',
        {
          p_attempt_id: attemptId,
        }
      );

      if (submitError) throw submitError;

      const finalResult = Array.isArray(data) ? data[0] : data;

      if (!finalResult) {
        throw new Error('Result could not be generated.');
      }

      setResult(finalResult);
      setSubmitted(true);
    } catch (err) {
      console.error('Submission error:', err);
      submittedRef.current = false;
      setError(err.message || 'Assessment submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Timer
  useEffect(() => {
    if (!attemptId || submitted || submitting) return;

    if (remainingTime <= 0) {
      submitAssessment(true);
      return;
    }

    const timer = setTimeout(() => {
      setRemainingTime((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [attemptId, remainingTime, submitted, submitting]);

  // Anti-cheating activity monitoring
  useEffect(() => {
    if (!attemptId || submitted) return;

    const handleVisibility = () => {
      logActivity(
        document.hidden ? 'tab_hidden' : 'tab_visible'
      );
    };

    const handleBlur = () => logActivity('window_blur');
    const handleFocus = () => logActivity('window_focus');

    const handleFullscreen = () => {
      logActivity(
        document.fullscreenElement
          ? 'fullscreen_entered'
          : 'fullscreen_exited'
      );
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('fullscreenchange', handleFullscreen);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('fullscreenchange', handleFullscreen);
    };
  }, [attemptId, submitted]);

  // Fullscreen
  const enterFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.error('Fullscreen error:', err);
    }
  };

  if (loading) {
    return (
      <div className="assessment-page">
        <div className="assessment-card">
          <h2>Loading Assessment...</h2>
          <p>Please wait while we prepare your questions.</p>
        </div>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="assessment-page">
        <div className="assessment-card">
          <h2>Unable to load assessment</h2>
          <p>{error}</p>

          <button className="assessment-primary" onClick={onBack}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[current];
  const currentOptions = normalizeOptions(currentQuestion?.options);

  const answeredCount = Object.keys(answers).length;

  const score = Number(result?.score || 0);
  const maxScore = Number(result?.max_score || 0);
  const percentage = Number(result?.percentage || 0);
  const passingMarks = Number(assessment?.passing_marks || 0);

  const passed = maxScore > 0 && score >= passingMarks;

  // Result screen
  if (submitted) {
    return (
      <div className="assessment-page">
        <div className="assessment-result">
          <div className="result-icon">
            {passed ? '🏆' : '📘'}
          </div>

          <span className="assessment-tag">
            ASSESSMENT COMPLETED
          </span>

          <h1>
            {passed ? 'Congratulations!' : 'Keep Practising!'}
          </h1>

          <p>You have completed {assessment.title}.</p>

          <div className="result-score">
            <strong>{score}/{maxScore}</strong>
            <span>Your Score</span>
          </div>

          <h3>{passed ? 'PASS' : 'NOT PASSED'}</h3>

          <p>{percentage.toFixed(1)}% marks obtained</p>

          <button className="assessment-primary" onClick={onBack}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Main assessment screen
  return (
    <div className="assessment-page">
      <div className="assessment-top">
        <div>
          <span className="assessment-tag">
            SMART HIRE · ONLINE TEST
          </span>

          <h1>{assessment.title}</h1>

          <p>
            {assessment.description ||
              'Answer all questions before the timer ends.'}
          </p>
        </div>

        <div className="assessment-timer">
          <span>TIME LEFT</span>
          <strong>{formatTime(remainingTime)}</strong>
        </div>
      </div>

      <div className="assessment-progress">
        <div
          style={{
            width: `${((current + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      <div className="assessment-card">
        <div className="question-heading">
          <span>
            QUESTION {current + 1} OF {questions.length}
          </span>

          <span>{answeredCount} Answered</span>
        </div>

        <h2>{currentQuestion.question_text}</h2>

        <div className="assessment-options">
          {currentOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              className={
                answers[currentQuestion.question_id] === option.key
                  ? 'assessment-option selected'
                  : 'assessment-option'
              }
              disabled={submitting}
              onClick={() =>
                saveAnswer(
                  currentQuestion.question_id,
                  option.key
                )
              }
            >
              <span>{option.key}</span>
              {option.text}
            </button>
          ))}
        </div>

        {error && (
          <p className="assessment-error">{error}</p>
        )}

        <div className="assessment-navigation">
          <button
            className="assessment-secondary"
            disabled={current === 0 || submitting}
            onClick={() => setCurrent((previous) => previous - 1)}
          >
            Previous
          </button>

          {current < questions.length - 1 ? (
            <button
              className="assessment-primary"
              disabled={submitting}
              onClick={() => setCurrent((previous) => previous + 1)}
            >
              Next Question →
            </button>
          ) : (
            <button
              className="assessment-primary"
              disabled={submitting}
              onClick={() => submitAssessment(false)}
            >
              {submitting ? 'Submitting...' : 'Submit Assessment'}
            </button>
          )}
        </div>
      </div>

      <div className="assessment-question-map">
        <h3>Question Navigator</h3>

        <div>
          {questions.map((question, index) => (
            <button
              key={question.question_id}
              className={`
                ${current === index ? 'current' : ''}
                ${answers[question.question_id] ? 'answered' : ''}
              `}
              onClick={() => setCurrent(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <p>Green = Answered · Blue = Current Question</p>
      </div>

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button
          className="assessment-secondary"
          onClick={enterFullscreen}
        >
          Enter Fullscreen
        </button>
      </div>
    </div>
  );
}
