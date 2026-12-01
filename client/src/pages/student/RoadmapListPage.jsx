import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listRoadmaps } from '../../api/roadmaps.js';
import RemoteStatus from '../../components/RemoteStatus.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import StudentPage from './StudentPage.jsx';

function RoadmapGroup({ id, title, roadmaps, completed }) {
  if (roadmaps.length === 0) return null;

  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="font-display text-2xl">
        {title}
      </h2>
      <ul className="divide-y divide-line border-y border-line">
        {roadmaps.map(
          ({
            id: roadmapId,
            career,
            completedSteps,
            totalSteps,
            progressPercent,
          }) => (
            <li key={roadmapId}>
              <Link
                to={`/roadmaps/${encodeURIComponent(roadmapId)}`}
                className="group flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-md px-2 py-4 hover:bg-accent/5 focus-visible:outline-2 focus-visible:outline-accent sm:px-4"
              >
                <span className="min-w-0 wrap-anywhere">
                  <span className="block text-lg font-semibold text-accent group-hover:underline group-focus-visible:underline">
                    {career.title}
                  </span>
                  <span className="text-sm text-muted">
                    {totalSteps === 0
                      ? 'All required levels met'
                      : `${completedSteps} of ${totalSteps} steps done`}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-sm font-semibold text-accent">
                  {completed ? 'Review roadmap' : 'Open roadmap'}
                  <span
                    aria-hidden="true"
                    className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </span>
                {!completed && (
                  <span className="flex w-full items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent/10"
                    >
                      <span
                        className="block h-full bg-accent"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-accent">
                      {progressPercent}%{' '}
                      <span className="sr-only">complete</span>
                    </span>
                  </span>
                )}
              </Link>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

function SavedRoadmaps({ roadmaps }) {
  const unfinished = roadmaps.filter(
    ({ completedSteps, totalSteps }) => completedSteps < totalSteps,
  );
  const completed = roadmaps.filter(
    ({ completedSteps, totalSteps }) => completedSteps === totalSteps,
  );
  return (
    <div className="space-y-8">
      <RoadmapGroup
        id="unfinished-roadmaps"
        title="Ready to continue"
        roadmaps={unfinished}
      />
      <RoadmapGroup
        id="completed-roadmaps"
        title="Completed roadmaps"
        roadmaps={completed}
        completed
      />
    </div>
  );
}

export default function RoadmapListPage() {
  const { token } = useAuth();
  const load = useCallback((signal) => listRoadmaps(token, signal), [token]);
  const result = useRemoteData(load);
  return (
    <StudentPage
      title="Learning roadmaps"
      description="Open a saved roadmap to track what you’ve completed."
    >
      <RemoteStatus {...result}>
        {result.data?.length ? (
          <SavedRoadmaps roadmaps={result.data} />
        ) : (
          <div className="space-y-3 border-y border-line py-5">
            <p className="text-muted">
              Choose a career to create your first learning roadmap.
            </p>
            <Link
              to="/careers"
              className="auth-button inline-flex items-center rounded-lg"
            >
              Browse careers
            </Link>
          </div>
        )}
      </RemoteStatus>
    </StudentPage>
  );
}
