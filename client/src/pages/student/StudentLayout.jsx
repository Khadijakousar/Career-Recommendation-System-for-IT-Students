import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import SkipLink from '../../components/SkipLink.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const assessments = [
  ['/profile', 'Profile'],
  ['/assessment/skills', 'Skills'],
  ['/assessment/interests', 'Interests'],
];

function NavigationLink({ to, end, children }) {
  return (
    <NavLink to={to} end={end} className="student-nav-link">
      {children}
    </NavLink>
  );
}

export default function StudentLayout() {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const inAssessments = assessments.some(
    ([path]) => path === pathname.replace(/\/$/, ''),
  );

  return (
    <div className="min-h-screen border-t-4 border-accent bg-paper text-ink">
      <SkipLink />
      <div className="mx-auto max-w-6xl px-4 sm:px-10">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 sm:py-5">
          <NavLink
            className="auth-link font-display text-xl tracking-tight"
            to="/dashboard"
          >
            Career Roadmap
          </NavLink>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="wrap-anywhere text-muted">{user.name}</span>
            <NavLink to="/account/password" className="auth-link">
              Change password
            </NavLink>
            <button type="button" className="auth-link" onClick={signOut}>
              Sign out
            </button>
          </div>
        </header>
        <div className="student-nav-shell sticky top-2 z-20 -mx-2 sm:mx-0 sm:w-fit">
          <nav
            aria-label="Student workspace"
            className="student-nav flex flex-wrap items-center justify-center rounded-[1.65rem] py-1 sm:gap-x-2 sm:px-2 sm:py-1.5"
          >
            <NavigationLink to="/dashboard" end>
              Dashboard
            </NavigationLink>
            <Link
              to="/assessment/skills"
              className="student-nav-link"
              aria-current={inAssessments ? 'true' : undefined}
            >
              Assessments
            </Link>
            <NavigationLink to="/careers">Careers</NavigationLink>
            <NavigationLink to="/recommendations">Matches</NavigationLink>
            <NavigationLink to="/roadmaps">Roadmaps</NavigationLink>
          </nav>
        </div>
        {inAssessments && (
          <nav
            aria-label="Assessment pages"
            className="mt-2 flex flex-wrap gap-x-2 border-b border-line sm:gap-x-3"
          >
            {assessments.map(([path, title]) => (
              <NavigationLink key={path} to={path} end>
                {title}
              </NavigationLink>
            ))}
          </nav>
        )}
        <main id="main-content" tabIndex={-1} className="py-8 sm:py-12">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
