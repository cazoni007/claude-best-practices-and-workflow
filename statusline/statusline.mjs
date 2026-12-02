// Claude Code status line: model · effort | context used | plan limits (or session cost on an API key).
// Claude Code pipes a JSON description of the session to stdin and shows what this prints.
// Docs: https://code.claude.com/docs/en/statusline
// Try it: echo '{"model":{"display_name":"Opus 5.5"},"effort":{"level":"high"}}' | node statusline/statusline.mjs

const percent = (value) => (typeof value === 'number' ? `${Math.round(value)}%` : null);

function render(session) {
  const parts = [];

  const model = session.model?.display_name ?? session.model?.id ?? 'unknown model';
  const effort = session.effort?.level; // absent when the model has no effort setting
  parts.push(effort ? `${model} · ${effort}` : model);

  const context = percent(session.context_window?.used_percentage);
  if (context) parts.push(`context ${context}`);

  // Plan limits exist only on Pro/Max subscriptions, after the first reply
  const fiveHours = percent(session.rate_limits?.five_hour?.used_percentage);
  const week = percent(session.rate_limits?.seven_day?.used_percentage);
  const cost = session.cost?.total_cost_usd;
  if (fiveHours || week) {
    parts.push(
      `limits ${[fiveHours && `5h ${fiveHours}`, week && `week ${week}`].filter(Boolean).join(' · ')}`,
    );
  } else if (typeof cost === 'number' && cost > 0) {
    // Without plan limits this is an API key, so the cost is real money
    parts.push(`$${cost.toFixed(2)} this session`);
  }

  return parts.join(' | ');
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let session = {};
  try {
    session = JSON.parse(raw);
  } catch {
    // Show what we can rather than an error in the status line
  }
  console.log(render(session));
});
