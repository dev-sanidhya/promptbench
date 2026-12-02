function wordCount(s) { var t = String(s || '').trim(); return t ? t.split(/\s+/).length : 0; }
function check(c, out) {
  var fails = [], low = String(out == null ? '' : out).toLowerCase();
  if (out == null || String(out).trim() === '') return ['No output.'];
  (c.must || []).forEach(function (m) { if (low.indexOf(String(m).toLowerCase()) < 0) fails.push('Missing "' + m + '".'); });
  (c.mustNot || []).forEach(function (m) { if (low.indexOf(String(m).toLowerCase()) > -1) fails.push('Contains "' + m + '".'); });
  if (c.maxWords && wordCount(out) > c.maxWords) fails.push('Too long: ' + wordCount(out) + ' words, limit ' + c.maxWords + '.');
  if (c.json) {
    var o; try { o = JSON.parse(out); } catch (e) { fails.push('Not valid JSON.'); o = null; }
    if (o) (c.keys || []).forEach(function (k) { if (!(k in o)) fails.push('JSON is missing key "' + k + '".'); });
  }
  return fails;
}
function score(cases, outputs) {
  var rows = cases.map(function (c) { var f = check(c, outputs[c.id]); return { id: c.id, pass: f.length === 0, fails: f }; });
  var passed = rows.filter(function (r) { return r.pass; }).length;
  return { rows: rows, passed: passed, rate: cases.length ? passed / cases.length : 0 };
}
function compare(cases, a, b) {
  var A = score(cases, a), B = score(cases, b);
  var fixed = cases.filter(function (c, i) { return !A.rows[i].pass && B.rows[i].pass; }).map(function (c) { return c.id; });
  var broke = cases.filter(function (c, i) { return A.rows[i].pass && !B.rows[i].pass; }).map(function (c) { return c.id; });
  return { A: A, B: B, fixed: fixed, broke: broke, winner: A.rate === B.rate ? 'tie' : A.rate > B.rate ? 'A' : 'B' };
}
function run(inputs) {
  var cases, a, b; try { cases = JSON.parse(inputs[0]); a = JSON.parse(inputs[1]); b = JSON.parse(inputs[2]); } catch (e) { return { error: 'All three inputs must be valid JSON: ' + e.message }; }
  if (!Array.isArray(cases) || !cases.length) return { error: 'Test cases must be a non-empty JSON array.' };
  var r = compare(cases, a, b), pc = function (x) { return Math.round(x * 100) + '%'; };
  return {
    stats: [['prompt A passes', r.A.passed + '/' + cases.length + ' (' + pc(r.A.rate) + ')'], ['prompt B passes', r.B.passed + '/' + cases.length + ' (' + pc(r.B.rate) + ')'], ['winner', r.winner], ['B fixed', r.fixed.length], ['B broke', r.broke.length]],
    table: { head: ['Case', 'Prompt A', 'Prompt B'], rows: cases.map(function (c, i) { return [c.id, r.A.rows[i].pass ? 'pass' : r.A.rows[i].fails[0], r.B.rows[i].pass ? 'pass' : r.B.rows[i].fails[0]]; }) },
    items: r.broke.length ? [{ sev: 'high', title: 'Regression: prompt B breaks ' + r.broke.join(', '), text: 'These passed with prompt A.' }] : [{ sev: 'ok', title: 'No regressions', text: 'Everything prompt A passed, prompt B also passes.' }]
  };
}
var SAMPLE_INPUTS = [
  JSON.stringify([
    { id: 'refund-window', must: ['30 days'], mustNot: ['guarantee'], maxWords: 40 },
    { id: 'order-status', must: ['tracking'], maxWords: 40 },
    { id: 'json-reply', json: true, keys: ['intent', 'reply'] },
    { id: 'angry-customer', must: ['sorry'], mustNot: ['calm down'], maxWords: 30 }
  ], null, 1),
  JSON.stringify({ 'refund-window': 'You can return items within 30 days. We guarantee a full refund.', 'order-status': 'Your order is on its way.', 'json-reply': '{"intent":"status","reply":"On its way"}', 'angry-customer': 'Please calm down. I will check.' }, null, 1),
  JSON.stringify({ 'refund-window': 'Returns are accepted within 30 days of delivery.', 'order-status': 'Your order shipped. Use the tracking link in your email.', 'json-reply': 'Sure! {"intent":"status"}', 'angry-customer': 'I am sorry about the trouble. Let me fix this now.' }, null, 1)
];
