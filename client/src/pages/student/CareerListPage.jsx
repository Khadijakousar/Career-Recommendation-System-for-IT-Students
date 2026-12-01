import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCareers } from '../../api/roadmaps.js';
import RemoteStatus from '../../components/RemoteStatus.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useRemoteData } from '../../hooks/useRemoteData.js';
import StudentPage from './StudentPage.jsx';

function CareerCatalog({ careers }) {
  const [query, setQuery] = useState('');
  const searchInput = useRef(null);
  const search = query.trim().toLowerCase();
  const matches = careers.filter(
    ({ title, interestArea }) =>
      title.toLowerCase().includes(search) ||
      interestArea.name.toLowerCase().includes(search),
  );

  return (
    <div className="space-y-5">
      <div className="max-w-md">
        <label htmlFor="career-search" className="text-sm font-semibold">
          Search careers
        </label>
        <input
          id="career-search"
          ref={searchInput}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Career title or interest area"
          className="form-input rounded-lg"
        />
      </div>
      <p role="status" className="text-sm text-muted">
        {search ? `${matches.length} of ${careers.length}` : careers.length}{' '}
        {careers.length === 1 ? 'career' : 'careers'}
      </p>
      {matches.length === 0 ? (
        <div className="space-y-3 border-y border-line py-5">
          <p className="text-muted">No careers match your search.</p>
          <button
            type="button"
            className="catalog-button rounded-lg"
            onClick={() => {
              setQuery('');
              searchInput.current.focus();
            }}
          >
            Clear search
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {matches.map(({ id, title, slug, description, interestArea }) => (
            <li key={id}>
              <Link
                to={`/careers/${encodeURIComponent(slug)}`}
                aria-labelledby={`career-title-${id}`}
                className="group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-md px-2 py-4 hover:bg-accent/5 focus-visible:outline-2 focus-visible:outline-accent sm:px-4 sm:py-5"
              >
                <div className="min-w-0 wrap-anywhere">
                  <h2
                    id={`career-title-${id}`}
                    className="font-display text-2xl text-accent group-hover:underline group-focus-visible:underline"
                  >
                    {title}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-muted">
                    {interestArea.name}
                  </p>
                  <p className="mt-2 max-w-prose leading-relaxed text-muted">
                    {description}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="text-lg text-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CareerListPage() {
  const { token } = useAuth();
  const load = useCallback((signal) => listCareers(token, signal), [token]);
  const result = useRemoteData(load);

  return (
    <StudentPage
      title="Browse careers"
      description="Explore IT career paths and see which skills each one requires."
    >
      <RemoteStatus {...result}>
        {result.data?.length ? (
          <CareerCatalog careers={result.data} />
        ) : (
          <p className="border-y border-line py-4 text-muted">
            No careers are available yet.
          </p>
        )}
      </RemoteStatus>
    </StudentPage>
  );
}
