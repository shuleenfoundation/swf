import { useOptions } from '../../context/OptionsContext.jsx';
import { ErrorState } from '../ui/States.jsx';

/** Renders children(options) once form option lists are loaded from the API. */
export default function OptionsGate({ children }) {
  const { options, loading, error, retry } = useOptions();
  if (loading) {
    return (
      <div className="form" aria-busy="true" aria-label="Loading form">
        {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ height: 64 }} />)}
      </div>
    );
  }
  if (error || !options) return <ErrorState title="The form could not be loaded" error={error} onRetry={retry} />;
  return children(options);
}
