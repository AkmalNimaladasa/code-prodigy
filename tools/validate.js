// Validate course: every code challenge's solution must pass; py ones exported for python check
const fs = require('fs');
global.window = global;
eval(['course-a', 'course-b', 'course-c'].map(f => fs.readFileSync(__dirname + '/../js/' + f + '.js', 'utf8')).join('\n'));
const py = [], sql = [];
let n = 0, bad = 0, lessons = 0;
(async () => {
  for (const t of COURSE.tracks) for (const l of t.lessons) {
    lessons++;
    for (const [i, it] of l.items.entries()) {
      n++;
      const id = `${l.id}:${i}`;
      if (it.t === 'mc' && !(it.a >= 0 && it.a < it.o.length)) { bad++; console.log('BAD mc', id); }
      if (it.t === 'fill' && it.code.split('___').length - 1 !== it.a.length) { bad++; console.log('BAD fill', id); }
      if (it.t !== 'code') continue;
      if (it.lang === 'py') py.push({ id, sol: it.sol, tests: it.tests || '', out: it.out });
      if (it.lang === 'sql') sql.push({ id, sol: it.sol, setup: it.sql, expect: it.expect });
      if (it.lang === 'js') {
        const logs = []; const con = { log: (...a) => logs.push(a.join(' ')) };
        const assert = (c, m) => { if (!c) throw new Error(m); };
        try {
          const AF = Object.getPrototypeOf(async function () {}).constructor;
          await new AF('console', 'assert', it.sol + '\n;' + (it.tests || ''))(con, assert);
          if (it.out != null && logs.join('\n').trim() !== it.out) throw new Error('out ' + logs);
        } catch (e) { bad++; console.log('FAIL js', id, e.message); }
      }
      if (it.lang === 'ts') py.push({ id, ts: true, sol: it.sol, tests: it.tests });
    }
  }
  fs.writeFileSync(process.env.TMPDIR + '/cp_py.json', JSON.stringify(py));
  fs.writeFileSync(process.env.TMPDIR + '/cp_sql.json', JSON.stringify(sql));
  console.log(`tracks=${COURSE.tracks.length} lessons=${lessons} items=${n} bad=${bad} py=${py.filter(p => !p.ts).length} ts=${py.filter(p => p.ts).length} sql=${sql.length}`);
})();
