import { useCallback, useEffect, useState } from 'react';

export const apiMessage = (error) =>
  error?.response?.data?.message ||
  (Array.isArray(error?.response?.data?.errors) && error.response.data.errors[0]?.msg) ||
  error?.message ||
  'Something went wrong. Please try again.';

/**
 * Runs an async function, exposing loading / data / error states.
 * `deps` must be a stable dependency array.
 */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    Promise.resolve()
      .then(run)
      .then((data) => {
        if (active) setState({ loading: false, data, error: null });
      })
      .catch((error) => {
        if (active) setState({ loading: false, data: null, error: apiMessage(error) });
      });
    return () => {
      active = false;
    };
  }, [run]);

  return { ...state, reload: run, setState };
}
