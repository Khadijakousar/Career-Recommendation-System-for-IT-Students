import { lazy, Suspense, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { generateRoadmap, getCareerDetails } from '../../api/roadmaps.js';
import RemoteStatus from '../../components/RemoteStatus.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import { useStudentSave } from '../../hooks/useStudentSave.js';
import SaveFeedback from './SaveFeedback.jsx';
import StudentPage from './StudentPage.jsx';

const SkillGapChart = lazy(() => import('./SkillGapChart.jsx'));

function SkillRequirements({ entries, showComparison }) {
  return (
    <section aria-labelledby="skill-requirements" className="space-y-3">
      <h2 id="skill-requirements" className="font-display text-2xl">
        Skill requirements
      </h2>
      <table className="w-full table-fixed border-y border-line text-center text-xs sm:text-sm [&_td]:px-1 [&_td]:py-2 [&_th]:py-2">
        <caption className="sr-only">
          Skill requirements on the 0 to 5 scale
        </caption>
        <thead className="bg-accent/5 text-muted">
          <tr>
            <th
              scope="col"
              className={`px-2 text-left ${showComparison ? 'w-[36%]' : 'w-[60%]'}`}
            >
              Skill
            </th>
            {showComparison && <th scope="col">Your level</th>}
            <th scope="col">Target</th>
            {showComparison && <th scope="col">Gap</th>}
            <th scope="col">{showComparison ? 'Priority' : 'Importance'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {entries.map(
            ({
              skillId,
              skill,
              studentLevel,
              requiredLevel,
              weight,
              priority,
              gap,
            }) => (
              <tr key={skillId}>
                <th
                  scope="row"
                  className="wrap-anywhere px-2 text-left text-sm font-semibold"
                >
                  {skill.name}
                  {showComparison && (
                    <span className="mt-0.5 block text-xs font-normal text-muted">
                      Importance {weight} of 5
                    </span>
                  )}
                </th>
                {showComparison && (
                  <td className="tabular-nums">{studentLevel ?? '—'}</td>
                )}
                <td className="tabular-nums">{requiredLevel}</td>
                {showComparison ? (
                  <>
                    <td className="tabular-nums">{gap ?? 'Met'}</td>
                    <td className="tabular-nums">{priority ?? '—'}</td>
                  </>
                ) : (
                  <td className="tabular-nums">{weight} of 5</td>
                )}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </section>
  );
}

function CareerDetails({ career, gap, token }) {
  const navigate = useNavigate();
  const generate = useStudentSave(async () => {
    const roadmap = await generateRoadmap(career.id, token);
    navigate(`/roadmaps/${encodeURIComponent(roadmap.id)}`);
  });
  const hasRequirements = career.requiredSkills.length > 0;
  const entries = gap ? [...gap.gaps, ...gap.met] : career.requiredSkills;

  return (
    <StudentPage title={career.title} description={career.description}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <Link to="/careers" className="auth-link">
            <span aria-hidden="true">← </span>All careers
          </Link>
          <p className="min-w-0 text-sm text-muted wrap-anywhere">
            Interest area · {career.interestArea.name}
          </p>
        </div>
        {!hasRequirements && (
          <p className="border-y border-line py-4 text-muted">
            No skill requirements have been added for this career.
          </p>
        )}
        {!gap && hasRequirements && (
          <p className="border-l-2 border-accent bg-accent/5 p-3 text-sm text-muted">
            Complete the{' '}
            <Link to="/assessment/skills" className="auth-link">
              skills assessment
            </Link>{' '}
            to see your gaps and generate a roadmap.
          </p>
        )}
        {gap && hasRequirements && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white/45 p-4 sm:p-5">
            <div className="space-y-1">
              <p className="font-semibold">
                Skill readiness{' '}
                <span className="ml-2 text-xl tabular-nums text-accent">
                  {gap.readinessPercent}%
                </span>
              </p>
              <p className="text-sm text-muted">
                Build a learning plan for this career from your skill gaps.
              </p>
            </div>
            <button
              type="button"
              className="auth-button rounded-lg"
              disabled={generate.pending}
              onClick={() => generate.submit()}
            >
              {generate.pending ? 'Generating…' : 'Generate roadmap'}
            </button>
          </div>
        )}
        <SaveFeedback error={generate.error} />
        {gap && hasRequirements && gap.gaps.length === 0 && (
          <p className="text-sm font-semibold text-accent">
            You meet every skill requirement for this career.
          </p>
        )}
        {hasRequirements && (
          <SkillRequirements entries={entries} showComparison={Boolean(gap)} />
        )}
        {gap?.gaps.length > 0 && (
          <Suspense
            fallback={
              <p role="status" className="text-muted">
                Loading chart…
              </p>
            }
          >
            <SkillGapChart gaps={gap.gaps} />
          </Suspense>
        )}
      </div>
    </StudentPage>
  );
}

export default function CareerDetailPage() {
  const { slug } = useParams();
  const { token } = useAuth();
  const load = useCallback(
    (signal) => getCareerDetails(slug, token, signal),
    [slug, token],
  );
  const result = useRemoteData(load);
  return (
    <RemoteStatus {...result}>
      {result.data && <CareerDetails {...result.data} token={token} />}
    </RemoteStatus>
  );
}
