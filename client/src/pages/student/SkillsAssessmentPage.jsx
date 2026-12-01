import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { saveStudentSkills, studentSkills } from '../../api/student.js';
import FormField from '../../components/FormField.jsx';
import RemoteStatus from '../../components/RemoteStatus.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { useStudentSave } from '../../hooks/useStudentSave.js';
import SaveFeedback from './SaveFeedback.jsx';
import StudentPage from './StudentPage.jsx';

const levels = [
  'None',
  'Beginner',
  'Basic',
  'Intermediate',
  'Advanced',
  'Expert',
].map((label, value) => ({ value, label: `${value} · ${label}` }));

export default function SkillsAssessmentPage() {
  const { token } = useAuth();
  const load = useCallback((signal) => studentSkills(token, signal), [token]);
  const result = useRemoteData(load);

  return (
    <StudentPage
      title="Skills assessment"
      description="Rate each skill from 0 (None) to 5 (Expert), then save your ratings together."
    >
      <RemoteStatus {...result}>
        {result.data?.groups.length ? (
          <SkillsForm {...result.data} token={token} />
        ) : (
          <div className="space-y-2 border-y border-line py-5">
            <p className="text-muted">No skills are available yet.</p>
            <Link to="/careers" className="auth-link">
              Browse careers
            </Link>
          </div>
        )}
      </RemoteStatus>
    </StudentPage>
  );
}

function SkillsForm({ groups, ratings, token }) {
  const ratingFields = useRef(null);
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(ratings.map(({ skillId, level }) => [skillId, level])),
  );
  const [triedSave, setTriedSave] = useState(false);
  const skills = groups.flatMap((group) => group.skills);
  const indices = new Map(skills.map(({ id }, index) => [id, index]));
  const rated = skills.filter(({ id }) => draft[id] !== undefined).length;
  const save = useStudentSave((body) => saveStudentSkills(token, body));
  const fields = save.error?.fields;

  function submit(event) {
    event.preventDefault();
    setTriedSave(true);
    if (rated < skills.length) {
      const firstUnrated = ratingFields.current.querySelector('select:invalid');
      firstUnrated?.focus({ preventScroll: true });
      firstUnrated?.scrollIntoView({ block: 'center' });
      return;
    }
    save.submit(skills.map(({ id }) => ({ skillId: id, level: draft[id] })));
  }

  return (
    <form noValidate onSubmit={submit}>
      <fieldset
        ref={ratingFields}
        disabled={save.pending}
        className="min-w-0 space-y-7"
      >
        <legend className="sr-only">Rate your skills</legend>
        {groups.map(({ category, skills: categorySkills }) => (
          <section key={category} className="border-t border-line pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="min-w-0 font-display text-2xl wrap-anywhere">
                {category}
              </h2>
              <p className="text-sm text-muted">
                {
                  categorySkills.filter(({ id }) => draft[id] !== undefined)
                    .length
                }{' '}
                of {categorySkills.length} rated
              </p>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {categorySkills.map(({ id, name }) => (
                <FormField
                  key={id}
                  label={name}
                  value={draft[id] ?? ''}
                  type="number"
                  options={levels}
                  placeholder="Select level"
                  error={
                    fields?.[`${indices.get(id)}.skillId`] ||
                    fields?.[`${indices.get(id)}.level`] ||
                    (triedSave && draft[id] === undefined
                      ? 'Select a level'
                      : undefined)
                  }
                  onChange={(level) => {
                    save.clearFeedback();
                    setDraft((current) => ({ ...current, [id]: level }));
                  }}
                />
              ))}
            </div>
          </section>
        ))}
      </fieldset>
      <div className="sticky bottom-0 mt-7 space-y-3 border-t border-line bg-paper py-3">
        {triedSave && rated < skills.length && (
          <p role="alert" className="text-sm text-error">
            Rate all skills before saving.
          </p>
        )}
        <SaveFeedback {...save} message="Skill ratings saved." />
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-28 flex-1">
            <p className="text-sm font-semibold text-accent">
              {rated} of {skills.length} skills rated
            </p>
            <progress
              aria-label="Skills rated"
              value={rated}
              max={skills.length}
              className="assessment-progress mt-1 block"
            />
          </div>
          <button
            type="submit"
            className={`${save.saved ? 'catalog-button' : 'auth-button'} rounded-lg`}
            disabled={save.pending}
          >
            {save.pending ? 'Saving…' : 'Save skill ratings'}
          </button>
          {save.saved && (
            <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2">
              <Link
                to="/assessment/interests"
                className="auth-button inline-flex items-center rounded-lg"
              >
                Continue to interests
              </Link>
              <Link to="/recommendations" className="auth-link">
                Go to recommendations
              </Link>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
