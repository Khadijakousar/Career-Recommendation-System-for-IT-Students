import { Link } from 'react-router-dom';

function nextStep({
  assessments,
  latestRecommendations,
  activeRoadmaps,
  savedRoadmapCount,
}) {
  const [roadmap] = activeRoadmaps;
  const [match] = latestRecommendations?.results ?? [];
  const { skills, interests } = assessments;

  if (roadmap) {
    return {
      title: `Continue your ${roadmap.career.title} roadmap`,
      detail: `${roadmap.completedSteps} of ${roadmap.totalSteps} steps done. Open your roadmap to see which skill to work on next.`,
      label: 'Continue roadmap',
      to: `/roadmaps/${encodeURIComponent(roadmap.id)}`,
    };
  }
  if (savedRoadmapCount > 0) {
    return {
      title: 'Review your completed roadmaps',
      detail:
        'You’ve finished the steps in your saved roadmaps. Review your work or explore another career when you’re ready.',
      label: 'View saved roadmaps',
      to: '/roadmaps',
    };
  }
  if (skills.totalCount === 0) {
    return {
      title: 'Explore the career catalog',
      detail:
        'Skill ratings are unavailable right now. You can still browse career descriptions and requirements.',
      label: 'Browse careers',
      to: '/careers',
    };
  }
  if (!skills.complete) {
    return {
      title: 'Rate your skills',
      detail: skills.completedCount
        ? `${skills.completedCount} of ${skills.totalCount} ratings are saved. Rate the remaining skills to finish this assessment.`
        : 'Rate each skill from 0 to 5 to get career matches based on what you know today.',
      label: skills.completedCount
        ? 'Finish skill ratings'
        : 'Start skills assessment',
      to: '/assessment/skills',
    };
  }
  if (
    !latestRecommendations &&
    interests.totalCount > 0 &&
    !interests.complete
  ) {
    return {
      title: 'Tell us what interests you',
      detail:
        'Answer the questionnaire to include the work you enjoy in your career matches.',
      label: interests.completedCount
        ? 'Finish interest assessment'
        : 'Start interest assessment',
      to: '/assessment/interests',
      secondary: { label: 'Use skills only for now', to: '/recommendations' },
    };
  }
  if (
    !latestRecommendations ||
    (latestRecommendations.mode === 'SKILLS_ONLY' && interests.complete)
  ) {
    return {
      title: latestRecommendations
        ? 'Update your matches with your interests'
        : 'Generate your career matches',
      detail:
        'Use your saved assessments to see which careers are the closest fit and what skills each one requires.',
      label: 'Open recommendations',
      to: '/recommendations',
    };
  }
  if (!match) {
    return {
      title: 'Explore the career catalog',
      detail:
        'Your last run returned no matches. Check the career catalog to see what’s available.',
      label: 'Browse careers',
      to: '/careers',
      secondary: { label: 'Try recommendations again', to: '/recommendations' },
    };
  }
  return {
    title: `Explore ${match.careerTitle}`,
    detail:
      'This is your top match. Review its skill requirements and generate a learning roadmap if it’s a career you’d like to pursue.',
    label: 'View top career',
    to: `/careers/${encodeURIComponent(match.career.slug)}`,
  };
}

export default function DashboardGuide({ data }) {
  const { title, detail, label, to, secondary } = nextStep(data);
  const gettingStarted =
    data.assessments.skills.completedCount === 0 &&
    data.assessments.interests.completedCount === 0 &&
    !data.latestRecommendations &&
    data.savedRoadmapCount === 0;

  return (
    <section
      aria-labelledby="dashboard-next-step"
      className="dashboard-guide grid gap-6 rounded-2xl border border-line p-5 sm:p-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-10"
    >
      <div className={gettingStarted ? 'min-w-0' : 'min-w-0 lg:col-span-2'}>
        <p className="text-sm font-semibold text-accent">
          {gettingStarted ? 'Welcome to Career Roadmap' : 'Your next step'}
        </p>
        <h2
          id="dashboard-next-step"
          className="mt-2 max-w-2xl font-display text-3xl leading-tight tracking-tight wrap-anywhere sm:text-4xl"
        >
          {title}
        </h2>
        <p className="mt-2 max-w-xl leading-relaxed text-muted">{detail}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            className="auth-button inline-flex items-center gap-2 rounded-lg"
            to={to}
          >
            {label}
            <span aria-hidden="true">→</span>
          </Link>
          {secondary && (
            <Link className="auth-link" to={secondary.to}>
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
      {gettingStarted && (
        <ol
          aria-label="How Career Roadmap works"
          className="min-w-0 list-decimal space-y-3 border-t border-accent/20 pt-4 pl-5 text-sm leading-relaxed text-muted marker:font-semibold marker:text-accent lg:border-t-0 lg:border-l lg:pt-0 lg:pl-9"
        >
          <li>
            <strong className="text-ink">Take the assessments.</strong> Rate
            your skills and answer questions about the work you enjoy.
          </li>
          <li>
            <strong className="text-ink">Compare your matches.</strong> See how
            your skills and interests fit each career.
          </li>
          <li>
            <strong className="text-ink">Build a roadmap.</strong> Pick a career
            and track the skills you need to learn.
          </li>
        </ol>
      )}
    </section>
  );
}
