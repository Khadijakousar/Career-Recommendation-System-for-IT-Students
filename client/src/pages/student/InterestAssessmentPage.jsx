import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { saveStudentInterests, studentInterests } from '../../api/student.js';
import RemoteStatus from '../../components/RemoteStatus.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { useStudentSave } from '../../hooks/useStudentSave.js';
import SaveFeedback from './SaveFeedback.jsx';
import StudentPage from './StudentPage.jsx';

export default function InterestAssessmentPage() {
  const { token } = useAuth();
  const load = useCallback(
    (signal) => studentInterests(token, signal),
    [token],
  );
  const result = useRemoteData(load);

  return (
    <StudentPage
      title="Interest assessment"
      description="Choose the option that best reflects what you enjoy for each question."
    >
      <RemoteStatus {...result}>
        {result.data?.questions.length ? (
          <InterestForm {...result.data} token={token} />
        ) : (
          <div className="space-y-2 border-y border-line py-5">
            <p className="text-muted">
              No questions are available yet. You can still generate matches
              from saved skill ratings.
            </p>
            <Link to="/recommendations" className="auth-link">
              Go to recommendations
            </Link>
          </div>
        )}
      </RemoteStatus>
    </StudentPage>
  );
}

function InterestForm({ questions, answers, token }) {
  const [draft, setDraft] = useState(() => {
    const saved = new Map(
      answers.map(({ questionId, optionId }) => [questionId, optionId]),
    );
    return Object.fromEntries(
      questions.flatMap(({ id, options }) =>
        options.some(({ id: optionId }) => optionId === saved.get(id))
          ? [[id, saved.get(id)]]
          : [],
      ),
    );
  });
  const [index, setIndex] = useState(() => {
    const firstUnanswered = questions.findIndex(({ id }) => !draft[id]);
    return firstUnanswered === -1 ? 0 : firstUnanswered;
  });
  const previousIndex = useRef(index);
  const questionTitle = useRef(null);
  const question = questions[index];
  const count = Object.keys(draft).length;
  const complete = count === questions.length;
  const save = useStudentSave(async (body) => {
    try {
      await saveStudentInterests(token, body);
    } catch (error) {
      const field = Object.keys(error.fields ?? {}).find((path) =>
        /^\d+\.optionId$/.test(path),
      );
      if (field) {
        const invalidIndex = Number(field.split('.')[0]);
        if (invalidIndex < questions.length) setIndex(invalidIndex);
      }
      throw error;
    }
  });
  const answerError = save.error?.fields?.[`${index}.optionId`];

  useEffect(() => {
    if (previousIndex.current !== index || answerError)
      questionTitle.current?.focus();
    previousIndex.current = index;
  }, [index, answerError]);

  function submit(event) {
    event.preventDefault();
    if (complete)
      save.submit(
        questions.map(({ id }) => ({ questionId: id, optionId: draft[id] })),
      );
  }

  return (
    <form
      onSubmit={submit}
      className="max-w-xl space-y-5 border-t border-line pt-5"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
          <p className="font-semibold text-accent">
            Question {index + 1} of {questions.length}
          </p>
          <p>{count} answered</p>
        </div>
        <progress
          aria-label="Questions answered"
          value={count}
          max={questions.length}
          className="assessment-progress block"
        />
      </div>
      <fieldset
        key={question.id}
        disabled={save.pending}
        className="min-w-0 space-y-2"
        aria-describedby={answerError ? 'answer-error' : undefined}
      >
        <legend
          ref={questionTitle}
          tabIndex={-1}
          aria-describedby={answerError ? 'answer-error' : undefined}
          className="mb-3 scroll-mt-4 font-display text-2xl leading-tight wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          {question.text}
        </legend>
        {answerError && (
          <p id="answer-error" className="text-sm text-error">
            {answerError}
          </p>
        )}
        {question.options.map(({ id, text }) => (
          <label
            key={id}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line bg-white/45 px-3 py-2 text-sm wrap-anywhere hover:bg-accent/5 has-checked:border-accent has-checked:bg-accent/8 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name="answer"
              value={id}
              checked={draft[question.id] === id}
              className="size-4 shrink-0 accent-accent focus-visible:outline-accent"
              onChange={() => {
                save.clearFeedback();
                setDraft((current) => ({ ...current, [question.id]: id }));
              }}
            />
            {text}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <button
          type="button"
          className="catalog-button rounded-lg"
          disabled={index === 0 || save.pending}
          onClick={() => setIndex(index - 1)}
        >
          Previous
        </button>
        {index < questions.length - 1 && (
          <button
            type="button"
            className={`${complete ? 'catalog-button' : 'auth-button'} rounded-lg`}
            disabled={!draft[question.id] || save.pending}
            onClick={() => setIndex(index + 1)}
          >
            Next
          </button>
        )}
        {(complete || index === questions.length - 1) && (
          <button
            type="submit"
            className={`${save.saved ? 'catalog-button' : 'auth-button'} rounded-lg`}
            disabled={!complete || save.pending}
          >
            {save.pending ? 'Saving…' : 'Save answers'}
          </button>
        )}
      </div>
      <SaveFeedback {...save} message="Interest answers saved." />
      {save.saved && (
        <Link
          to="/recommendations"
          className="auth-button inline-flex items-center rounded-lg"
        >
          Continue to recommendations
        </Link>
      )}
    </form>
  );
}
