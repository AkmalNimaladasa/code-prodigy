// Course part B: JavaScript, TypeScript, Web, Java
T('js', 'JavaScript', '⚡', '#f7df1e', 'js', 'The language of the web. Runs in every browser.', [
  LS('j1', 'JS basics', [
    L('Hello JavaScript', 'In JS you print with <code>console.log()</code>. Lines usually end with <code>;</code> (optional but common).', 'console.log("Hello from JS");'),
    L('Variables: let & const', '<code>const</code> = can\'t be reassigned (use by default)<br><code>let</code> = can change<br>(Old code uses <code>var</code> — avoid it.)', 'const name = "Akmal";\nlet xp = 0;\nxp = xp + 10;\nconsole.log(name, xp);'),
    M('Which keyword makes a variable that can NOT be reassigned?', ['let', 'var', 'const', 'fixed'], 2, 'const = constant.'),
    M('What happens?', ['Prints 2', 'Error: assignment to constant', 'Prints 1', 'Prints undefined'], 1, 'You can\'t reassign a const.', 'const a = 1;\na = 2;'),
    L('Template literals', 'Backticks <code>`</code> + <code>${ }</code> — like Python f-strings.', 'const lvl = 5;\nconsole.log(`Level ${lvl}`);'),
    C('js', 'Log <b>I am learning JS</b> to the console.', '', { out: 'I am learning JS' }, 'console.log("I am learning JS");', 'console.log("I am learning JS");'),
    C('js', 'Create <code>const name = "Akmal"</code> and log <b>Hi Akmal</b> using a template literal.', '', { out: 'Hi Akmal' }, 'const name = "Akmal";\nconsole.log(`Hi ${name}`);', 'console.log(`Hi ${name}`) — use backticks!'),
  ]),
  LS('j2', 'Types & comparisons', [
    L('JS types', '<code>"text"</code> string · <code>42</code> number · <code>true</code> boolean · <code>null</code> · <code>undefined</code> · <code>[1,2]</code> array · <code>{a:1}</code> object'),
    L('=== vs ==', 'Always use <code>===</code> (strict). <code>==</code> converts types and causes weird bugs.', '5 == "5"   // true 😬\n5 === "5"  // false ✅'),
    M('What is 5 === "5" ?', ['true', 'false', 'Error', 'undefined'], 1, 'Strict equality also checks the type: number vs string.'),
    M('What does typeof [] return?', ['"array"', '"object"', '"list"', '"undefined"'], 1, 'Arrays are a special kind of object in JS. Use Array.isArray() to check.'),
    F('Check strictly that age equals 18', 'if (age ___ 18) {\n  console.log("18!");\n}', ['==='], ['=', '=='], 'Use === for comparisons in JS.'),
  ]),
  LS('j3', 'Functions & arrows', [
    L('Two ways to write functions', '', 'function add(a, b) {\n  return a + b;\n}\n\nconst add2 = (a, b) => a + b;  // arrow function'),
    M('What does this return?', ['6', '9', '33', 'undefined'], 1, '3 * 3 = 9', 'const triple = n => n * 3;\ntriple(3);'),
    C('js', 'Write a function <code>greet(name)</code> that returns <code>"Hello, " + name</code>.', 'function greet(name) {\n  \n}', { tests: 'assert(greet("Akmal") === "Hello, Akmal", "greet(\'Akmal\') should be \'Hello, Akmal\'");' }, 'function greet(name) {\n  return "Hello, " + name;\n}', 'return "Hello, " + name;'),
    C('js', 'Write an arrow function <code>isAdult</code> that returns true if age >= 18.', 'const isAdult = (age) => ', { tests: 'assert(isAdult(20) === true, "20 → true");\nassert(isAdult(12) === false, "12 → false");' }, 'const isAdult = (age) => age >= 18;', 'const isAdult = (age) => age >= 18;'),
  ]),
  LS('j4', 'Arrays & objects', [
    L('Arrays', '', 'const langs = ["JS", "Python"];\nlangs.push("Java");   // add\nlangs.length;         // 3\nlangs[0];             // "JS"'),
    L('map / filter / reduce', 'The 3 super-powers of modern JS:', 'const nums = [1, 2, 3, 4];\nnums.map(n => n * 2);        // [2,4,6,8]\nnums.filter(n => n > 2);     // [3,4]\nnums.reduce((s, n) => s + n, 0); // 10'),
    M('[1,2,3].map(n => n + 1) gives?', ['[1,2,3]', '[2,3,4]', '6', '[0,1,2]'], 1, 'map transforms every item.'),
    M('[5,10,15].filter(n => n > 7) gives?', ['[5]', '[10,15]', '[5,10,15]', '25'], 1, 'filter keeps items where the test is true.'),
    L('Objects', '', 'const user = { name: "Akmal", xp: 120 };\nuser.name;        // "Akmal"\nuser.xp += 10;\nconst { name } = user;  // destructuring'),
    C('js', 'Write <code>doubleAll(arr)</code> that returns a new array with every number doubled (use map).', 'function doubleAll(arr) {\n  \n}', { tests: 'assert(JSON.stringify(doubleAll([1,2,3])) === "[2,4,6]", "[1,2,3] → [2,4,6]");' }, 'function doubleAll(arr) {\n  return arr.map(n => n * 2);\n}', 'return arr.map(n => n * 2);'),
    C('js', 'Write <code>totalXP(users)</code> that sums the <code>xp</code> of all users.', 'function totalXP(users) {\n  \n}', { tests: 'assert(totalXP([{xp:10},{xp:5}]) === 15, "should be 15");\nassert(totalXP([]) === 0, "empty → 0");' }, 'function totalXP(users) {\n  return users.reduce((s, u) => s + u.xp, 0);\n}', 'Use a for loop, or users.reduce((s, u) => s + u.xp, 0)'),
  ]),
  LS('j5', 'Loops & logic', [
    L('Loops in JS', '', 'for (let i = 0; i < 3; i++) {\n  console.log(i);\n}\n\nfor (const lang of langs) {\n  console.log(lang);\n}'),
    M('How many times does it log?', ['4', '5', '6', 'Forever'], 1, 'i = 0,1,2,3,4 → 5 times.', 'for (let i = 0; i < 5; i++) console.log(i);'),
    C('js', 'FizzBuzz! Write <code>fizz(n)</code>: return "FizzBuzz" if n divisible by 3 AND 5, "Fizz" if by 3, "Buzz" if by 5, otherwise the number as a string.', 'function fizz(n) {\n  \n}', { tests: 'assert(fizz(15) === "FizzBuzz", "15");\nassert(fizz(9) === "Fizz", "9");\nassert(fizz(10) === "Buzz", "10");\nassert(fizz(7) === "7", "7 → \\"7\\"");' }, 'function fizz(n) {\n  if (n % 15 === 0) return "FizzBuzz";\n  if (n % 3 === 0) return "Fizz";\n  if (n % 5 === 0) return "Buzz";\n  return String(n);\n}', 'Check 15 first! Use n % 3 === 0. Return String(n) at the end.'),
  ]),
  LS('j6', 'Async & APIs', [
    L('Why async?', 'Getting data from the internet takes time. JS doesn\'t freeze — it uses <b>Promises</b> and <code>async/await</code> to wait without blocking.'),
    L('fetch an API', 'APIs send data as <b>JSON</b> (looks like JS objects). This is how apps talk to servers — and to AI models!', 'async function getUser() {\n  const res = await fetch("https://api.github.com/users/octocat");\n  const data = await res.json();\n  console.log(data.name);\n}'),
    M('What does await do?', ['Deletes data', 'Waits for a Promise to finish', 'Makes code faster', 'Creates a loop'], 1, 'await pauses that function until the result arrives.'),
    M('What format do most web APIs return?', ['JSON', 'PDF', 'MP3', 'Excel'], 0, 'JSON = JavaScript Object Notation.'),
    C('js', 'Write an <code>async</code> function <code>getData()</code> that returns <code>await Promise.resolve(42)</code>.', '', { tests: 'const r = await getData();\nassert(r === 42, "should resolve to 42");' }, 'async function getData() {\n  return await Promise.resolve(42);\n}', 'async function getData() { return await Promise.resolve(42); }'),
  ]),
  LS('j7', 'The DOM', [
    L('JS controls web pages', 'The <b>DOM</b> is the page as objects JS can change.', 'const btn = document.querySelector("#btn");\nbtn.addEventListener("click", () => {\n  btn.textContent = "Clicked!";\n});'),
    M('Which picks an element by CSS selector?', ['document.querySelector()', 'console.log()', 'fetch()', 'Math.random()'], 0, 'querySelector("#id" or ".class").'),
    H('Make the button change the heading text to <b>Clicked!</b> when tapped. Then tap the button in the preview.', '<h2 id="title">Hello</h2>\n<button id="btn">Tap me</button>\n<script>\nconst btn = document.querySelector("#btn");\nbtn.addEventListener("click", () => {\n  // change the title here\n});\n</script>', [['click', '#btn'], ['text', '#title', 'Clicked!']], '<h2 id="title">Hello</h2>\n<button id="btn">Tap me</button>\n<script>\nconst btn = document.querySelector("#btn");\nbtn.addEventListener("click", () => {\n  document.querySelector("#title").textContent = "Clicked!";\n});\n</script>'),
  ]),
]);

T('ts', 'TypeScript', '🛡️', '#3178c6', 'ts', 'JavaScript + types = fewer bugs. Used by every serious team.', [
  LS('t1', 'Why types?', [
    L('TypeScript = JS with labels', 'TypeScript adds <b>types</b> so your editor catches mistakes <i>before</i> you run the code.', 'let age: number = 21;\nlet name: string = "Akmal";\nlet pro: boolean = true;\n\nage = "old"; // ❌ Error caught instantly!'),
    M('What does TypeScript add to JavaScript?', ['Sound', 'Types', 'Speed', 'AI'], 1, 'Types describe what kind of value each thing is.'),
    M('Which line is an error in TS?', ['let x: number = 5;', 'let x: string = 5;', 'let x: boolean = true;', 'let x = "hi";'], 1, '5 is a number, not a string.'),
    F('Give the function typed parameters', 'function add(a: ___, b: ___): number {\n  return a + b;\n}', ['number', 'number'], ['string', 'boolean'], 'a and b are numbers.'),
    C('ts', 'Write a typed function <code>area(w: number, h: number): number</code>.', 'function area(w: number, h: number): number {\n  \n}', { tests: 'assert(area(3, 4) === 12, "3×4 = 12");' }, 'function area(w: number, h: number): number {\n  return w * h;\n}', 'return w * h;'),
  ]),
  LS('t2', 'Interfaces & types', [
    L('Describe objects', 'An <b>interface</b> (or <code>type</code>) describes an object\'s shape.', 'interface User {\n  name: string;\n  xp: number;\n  email?: string;  // ? = optional\n}\n\nconst u: User = { name: "Akmal", xp: 10 };'),
    M('What does ? mean in email?: string', ['Required', 'Optional', 'Error', 'Private'], 1, 'Optional — the property may be missing.'),
    L('Union types', 'A value can be one of several types.', 'type Status = "loading" | "done" | "error";\nlet s: Status = "done";'),
    M('Which is valid?', ['let r: Role = "admin";', 'let r: Role = "boss";', 'let r: Role = 5;', 'None'], 0, 'Only "admin" or "user" allowed.', 'type Role = "admin" | "user";'),
    C('ts', 'Define <code>interface Player { name: string; level: number }</code> and a function <code>levelUp(p: Player): Player</code> returning a copy with level + 1.', 'interface Player {\n  \n}\n\nfunction levelUp(p: Player): Player {\n  \n}', { tests: 'const r = levelUp({ name: "A", level: 1 });\nassert(r.level === 2 && r.name === "A", "level should become 2");' }, 'interface Player {\n  name: string;\n  level: number;\n}\n\nfunction levelUp(p: Player): Player {\n  return { ...p, level: p.level + 1 };\n}', 'return { ...p, level: p.level + 1 }; — ...p copies all fields.'),
  ]),
  LS('t3', 'Generics', [
    L('Generics = type variables', '<code>&lt;T&gt;</code> lets a function work with any type while staying safe.', 'function first<T>(arr: T[]): T {\n  return arr[0];\n}\nfirst([1, 2]);      // number\nfirst(["a", "b"]);  // string'),
    M('What type does first(["x","y"]) return?', ['number', 'string', 'any', 'T[]'], 1, 'T becomes string.'),
    C('ts', 'Write generic <code>last&lt;T&gt;(arr: T[]): T</code> returning the last item.', 'function last<T>(arr: T[]): T {\n  \n}', { tests: 'assert(last([1,2,3]) === 3, "→ 3");\nassert(last(["a","b"]) === "b", "→ b");' }, 'function last<T>(arr: T[]): T {\n  return arr[arr.length - 1];\n}', 'arr[arr.length - 1]'),
  ]),
]);

T('web', 'Web Dev', '🌐', '#e34f26', 'html', 'HTML, CSS, React — build what people see.', [
  LS('w1', 'HTML', [
    L('HTML = structure', 'HTML uses <b>tags</b> to describe content. Most tags open and close.', '<h1>Big title</h1>\n<p>A paragraph.</p>\n<a href="https://github.com">A link</a>\n<img src="cat.png" alt="A cat">\n<button>Click</button>'),
    M('Which tag makes the biggest heading?', ['<h6>', '<h1>', '<head>', '<p>'], 1, 'h1 is the biggest, h6 the smallest.'),
    M('Which tag makes a link?', ['<link>', '<a>', '<href>', '<url>'], 1, '<a href="..."> = anchor = link.'),
    H('Make an <code>&lt;h1&gt;</code> that says <b>Akmal Dev</b> and a <code>&lt;p&gt;</code> with any text.', '<!-- write your HTML here -->\n', [['exists', 'h1'], ['text', 'h1', 'Akmal Dev'], ['exists', 'p']], '<h1>Akmal Dev</h1>\n<p>Future software prodigy.</p>'),
  ]),
  LS('w2', 'CSS', [
    L('CSS = style', 'CSS picks elements and styles them.', 'h1 {\n  color: purple;\n  font-size: 40px;\n}\n.card { padding: 16px; border-radius: 12px; }\n#hero { background: black; }'),
    M('In CSS, .box selects…', ['id="box"', 'class="box"', '<box> tags', 'Nothing'], 1, '. = class, # = id.'),
    L('Flexbox = easy layout', '', '.row {\n  display: flex;\n  gap: 12px;\n  justify-content: center;\n  align-items: center;\n}'),
    M('Which makes children sit side by side?', ['display: flex', 'color: red', 'font-size: 2px', 'margin: 0'], 0, 'Flexbox lays children in a row by default.'),
    H('Style the <code>.btn</code> so its background is <b>green</b>.', '<style>\n.btn {\n  \n}\n</style>\n<button class="btn">Go</button>', [['style', '.btn', 'backgroundColor', 'rgb(0, 128, 0)']], '<style>\n.btn {\n  background: green;\n}\n</style>\n<button class="btn">Go</button>'),
  ]),
  LS('w3', 'React basics', [
    L('React = UI from components', 'React (by Meta) builds UIs from reusable <b>components</b>. It\'s the #1 front-end tool for jobs. Components are functions that return JSX (HTML-like JS).', 'function Welcome({ name }) {\n  return <h1>Hi {name}</h1>;\n}\n\n<Welcome name="Akmal" />'),
    L('State', '<code>useState</code> stores data that changes. When it changes, React re-draws.', 'function Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      {count}\n    </button>\n  );\n}'),
    M('What happens when you call setCount?', ['Nothing', 'React re-renders with the new value', 'The page reloads', 'An error'], 1, 'Updating state triggers a re-render.'),
    M('What are props?', ['Inputs passed to a component', 'CSS files', 'Databases', 'Errors'], 0, '<Welcome name="Akmal" /> → name is a prop.'),
    LAB('Build a React app (desktop)', 'Real React projects need a PC. Or try in your phone browser with StackBlitz (works on mobile!).', [['StackBlitz React (works on phone)', 'https://stackblitz.com/fork/react'], ['React official tutorial', 'https://react.dev/learn/tutorial-tic-tac-toe']], ['Open StackBlitz React', 'Edit App.jsx to show your name', 'Add a counter button with useState', 'Follow the official Tic-Tac-Toe tutorial']),
  ]),
]);

T('java', 'Java', '☕', '#ed8b00', 'java', 'Enterprise, banks, Android. Strict and powerful.', [
  LS('v1', 'Java basics', [
    L('Hello Java', 'Java code lives in <b>classes</b>. Programs start from <code>main</code>. Every statement ends with <code>;</code>.', 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello Java");\n  }\n}'),
    M('How do you print in Java?', ['print()', 'console.log()', 'System.out.println()', 'echo'], 2, 'System.out.println prints a line.'),
    L('Typed variables', 'Java is <b>statically typed</b>: declare the type first.', 'int age = 21;\ndouble price = 9.99;\nString name = "Akmal";\nboolean pro = true;'),
    M('Which is correct Java?', ['age = 21', 'int age = 21;', 'let age = 21;', 'age: int = 21'], 1, 'type name = value;'),
    F('Declare text and a whole number', '___ name = "Akmal";\n___ level = 3;', ['String', 'int'], ['str', 'number', 'let'], 'String (capital S) and int.'),
    M('What is missing?', ['A semicolon ;', 'A colon :', 'Brackets', 'Nothing'], 0, 'Java statements end with ;', 'int x = 5'),
  ]),
  LS('v2', 'Control flow', [
    L('if, for, while', 'Looks like JavaScript!', 'for (int i = 0; i < 3; i++) {\n  if (i % 2 == 0) {\n    System.out.println(i + " even");\n  } else {\n    System.out.println(i + " odd");\n  }\n}'),
    M('What prints?', ['Small', 'Big', 'Nothing', 'Error'], 1, '10 > 5 is true.', 'int n = 10;\nif (n > 5) System.out.println("Big");\nelse System.out.println("Small");'),
    O('Order this Java loop that prints 0 to 2', ['for (int i = 0; i < 3; i++) {', '  System.out.println(i);', '}'], 'Opening line, body, closing brace.'),
  ]),
  LS('v3', 'Methods & classes', [
    L('Methods', 'Methods declare their return type.', 'static int square(int n) {\n  return n * n;\n}'),
    M('What does void mean?', ['Returns a number', 'Returns nothing', 'Returns text', 'Is an error'], 1, 'void = no return value.'),
    L('Classes & objects', 'Java is fully object-oriented.', 'class Dog {\n  String name;\n  Dog(String name) { this.name = name; }\n  void bark() { System.out.println(name + ": Woof"); }\n}\n\nDog d = new Dog("Rex");\nd.bark();'),
    M('Which keyword creates an object?', ['make', 'new', 'create', 'object'], 1, 'new Dog("Rex")'),
    F('Complete the method', 'static ___ add(int a, int b) {\n  ___ a + b;\n}', ['int', 'return'], ['void', 'print'], 'Returns an int.'),
    LAB('Run Java code', 'Java needs a compiler. Use a free online one — works on phone too!', [['OneCompiler Java', 'https://onecompiler.com/java'], ['Programiz Java', 'https://www.programiz.com/java-programming/online-compiler/']], ['Open OneCompiler', 'Print your name', 'Write square(int n) and print square(7)', 'Make a Dog class with a bark() method']),
  ]),
  LS('v4', 'Collections & OOP', [
    L('ArrayList & HashMap', '', 'ArrayList<String> langs = new ArrayList<>();\nlangs.add("Java");\nlangs.size();\n\nHashMap<String, Integer> xp = new HashMap<>();\nxp.put("Akmal", 100);\nxp.get("Akmal");'),
    M('Java\'s version of a Python dict is…', ['ArrayList', 'HashMap', 'Array', 'String'], 1, 'HashMap stores key → value.'),
    L('4 pillars of OOP', '<b>Encapsulation</b> — hide data behind methods (private)<br><b>Inheritance</b> — <code>class Cat extends Animal</code><br><b>Polymorphism</b> — same method, different behaviour<br><b>Abstraction</b> — show only what matters (interfaces)'),
    M('class Cat extends Animal is an example of…', ['Encapsulation', 'Inheritance', 'Abstraction', 'Recursion'], 1, 'Cat inherits Animal\'s fields and methods.'),
    M('Making fields private with getters is…', ['Encapsulation', 'Inheritance', 'Polymorphism', 'Looping'], 0, 'Encapsulation protects data.'),
  ]),
]);
