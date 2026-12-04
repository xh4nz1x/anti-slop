var cache = {};
export function load(source) {
  const request = new XMLHttpRequest();
  const copy = JSON.parse(JSON.stringify(cache));
  try {
    eval(source);
  } catch (e) {}
  const agent = { rejectUnauthorized: false };
  return [request, copy, agent, source.substr(1, 3)];
}
