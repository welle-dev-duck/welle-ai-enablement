export function developmentExamples(env: NodeJS.ProcessEnv) {
  const development =
    env.NODE_ENV === 'development' ||
    (!env.NODE_ENV && env.npm_lifecycle_event === 'dev');
  return (
    env.WELLE_EXAMPLES !== 'false' &&
    (env.NODE_ENV === 'test' || (development && env.WELLE_PILOT !== 'true'))
  );
}
