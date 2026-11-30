// Course content part A: helpers + Start Here + Python
window.COURSE = { tracks: [] };
const L = (h, b, code) => ({ t: 'learn', h, b, code });
const M = (q, o, a, e, code) => ({ t: 'mc', q, o, a, e, code });
const F = (q, code, a, extra, e) => ({ t: 'fill', q, code, a, extra: extra || [], e });
const O = (q, lines, e) => ({ t: 'order', q, lines, e });
const C = (lang, q, start, check, sol, hint) => Object.assign({ t: 'code', lang, q, start, sol, hint }, check);
const H = (q, start, tests, sol) => ({ t: 'code', lang: 'html', q, start, tests, sol });
const LAB = (h, b, links, steps) => ({ t: 'lab', h, b, links, steps });
const T = (id, name, icon, color, lang, desc, lessons) => COURSE.tracks.push({ id, name, icon, color, lang, desc, lessons });
const LS = (id, name, items) => ({ id, name, items });

T('start', 'Start Here', '🚀', '#58cc02', 'py', 'Zero experience? Perfect. Learn what code actually is.', [
  LS('s1', 'What is code?', [
    L('Code = instructions', 'A computer is <b>very fast</b> but <b>very literal</b>. It does exactly what you say, nothing more.<br><br><b>Code</b> is a list of instructions written in a language the computer understands.'),
    L('Input → Process → Output', 'Almost every program does 3 things:<br>1️⃣ takes <b>input</b> (a tap, a message, a photo)<br>2️⃣ <b>processes</b> it (does maths, checks rules)<br>3️⃣ gives <b>output</b> (shows a screen, sends a message).<br><br>Instagram, ChatGPT, games — all follow this.'),
    M('What does a computer do with code?', ['Guesses what you meant', 'Follows the instructions exactly', 'Ignores mistakes', 'Learns it by itself'], 1, 'Computers follow instructions exactly — that\'s why small typos cause errors.'),
    L('Programming languages', '<b>Python</b> 🐍 — easiest to read. #1 for AI & machine learning.<br><b>JavaScript</b> ⚡ — runs every website, in every browser.<br><b>TypeScript</b> 🛡️ — JavaScript with safety labels (types).<br><b>Java</b> ☕ — banks, big companies, Android.<br><br>You will learn all four. We start with Python.'),
    M('Which language is the #1 choice for AI and machine learning?', ['Java', 'Python', 'HTML', 'TypeScript'], 1, 'Python powers PyTorch, TensorFlow, scikit-learn and most AI tools.'),
    M('Which language runs inside every web browser?', ['JavaScript', 'Python', 'Java', 'C++'], 0, 'Every browser (Chrome, Safari…) has a JavaScript engine built in.'),
    L('Your first line of code', '<code>print()</code> tells Python to show something on screen. Text goes inside quotes.', 'print("Hi Akmal")'),
    C('py', 'Make the computer say: <b>Hello, World!</b> (type it inside the quotes, then tap Check)', 'print("")', { out: 'Hello, World!' }, 'print("Hello, World!")', 'Type Hello, World! between the two quote marks.'),
  ]),
  LS('s2', 'Think like a programmer', [
    L('Algorithms = recipes', 'An <b>algorithm</b> is a step-by-step recipe to solve a problem. Programmers break big problems into tiny, clear steps.'),
    O('Put the "make tea" algorithm in order', ['Boil water', 'Put tea bag in cup', 'Pour water into cup', 'Wait 3 minutes', 'Remove tea bag'], 'Order matters! Computers run code top to bottom.'),
    L('Code runs top to bottom', 'Python reads your code line by line, from the top.', 'print("1st")\nprint("2nd")\nprint("3rd")'),
    M('What prints first?', ['C', 'A', 'B', 'They print at once'], 1, 'Line 1 runs first.', 'print("A")\nprint("B")\nprint("C")'),
    L('Bugs 🐛', 'A <b>bug</b> is a mistake in code. <b>Debugging</b> is finding and fixing it. Every great engineer writes bugs daily — the skill is fixing them fast.<br><br><b>Tip:</b> read the error message. It usually tells you the line and the problem.'),
    M('This code has a bug. What is wrong?', ['print is spelled wrong', 'The closing quote is missing', 'Nothing', 'Needs a semicolon'], 1, 'Text needs a quote at the start AND end.', 'print("Hello)'),
    C('py', 'Fix the bug so it prints <b>Bug fixed</b>', 'print("Bug fixed)', { out: 'Bug fixed' }, 'print("Bug fixed")', 'Add the missing closing quote "'),
  ]),
  LS('s3', 'Your developer toolkit', [
    L('The tools every dev uses', '🖊️ <b>Code editor</b> — VS Code (free)<br>⌨️ <b>Terminal</b> — type commands to the computer<br>🌳 <b>Git & GitHub</b> — save versions & share code<br>🌐 <b>Browser DevTools</b> — inspect websites<br>🤖 <b>AI assistants</b> — Claude, ChatGPT, Copilot help you code faster'),
    M('Where do developers store and share code online?', ['Instagram', 'GitHub', 'Google Docs', 'WhatsApp'], 1, 'GitHub hosts code — this app lives there too!'),
    M('You get an error. What should you do FIRST?', ['Delete everything', 'Read the error message carefully', 'Give up', 'Restart the computer'], 1, 'Error messages tell you the line number and type of problem.'),
    L('How to learn fast', '1. Do a little <b>every day</b> (keep your streak 🔥)<br>2. <b>Type</b> code yourself — don\'t just read<br>3. <b>Build projects</b> — that\'s where you really learn<br>4. Use AI to <b>explain</b>, not to do it for you'),
    LAB('Set up your PC (desktop)', 'When you\'re at a laptop/PC, install the free pro tools. You can keep learning on your phone in this app meanwhile.', [['VS Code', 'https://code.visualstudio.com/'], ['Python', 'https://www.python.org/downloads/'], ['Node.js (JavaScript)', 'https://nodejs.org/'], ['Git', 'https://git-scm.com/downloads']], ['Install VS Code', 'Install Python (tick "Add to PATH" on Windows)', 'Install Node.js LTS', 'Install Git', 'Open a terminal and type: python --version']),
  ]),
]);

T('py', 'Python', '🐍', '#3776ab', 'py', 'The language of AI. Easy to read, insanely powerful.', [
  LS('p1', 'Variables', [
    L('Variables are labelled boxes', 'A <b>variable</b> stores a value under a name. Use <code>=</code> to put a value in the box.', 'name = "Akmal"\nage = 21\nprint(name)\nprint(age)'),
    M('What does this print?', ['name', 'Akmal', '"Akmal"', 'Error'], 1, 'print(name) shows the VALUE inside the variable.', 'name = "Akmal"\nprint(name)'),
    L('Data types', '<code>"hello"</code> → <b>str</b> (text)<br><code>42</code> → <b>int</b> (whole number)<br><code>3.14</code> → <b>float</b> (decimal)<br><code>True / False</code> → <b>bool</b> (yes/no)'),
    M('What type is 9.99 ?', ['int', 'str', 'float', 'bool'], 2, 'Numbers with a decimal point are floats.'),
    F('Store 100 in a variable called score', '___ = ___', ['score', '100'], ['"score"', 'print'], 'Name on the left, value on the right.'),
    L('Variables can change', 'Giving a variable a new value replaces the old one.', 'score = 10\nscore = 50\nprint(score)  # 50'),
    C('py', 'Create a variable <code>city</code> with the value <b>"Colombo"</b>, then print it.', '# your code here\n', { out: 'Colombo' }, 'city = "Colombo"\nprint(city)', 'city = "Colombo" on one line, print(city) on the next.'),
  ]),
  LS('p2', 'Numbers & maths', [
    L('Maths operators', '<code>+</code> add  <code>-</code> subtract  <code>*</code> multiply  <code>/</code> divide<br><code>//</code> whole-number divide  <code>%</code> remainder  <code>**</code> power', 'print(7 + 3)   # 10\nprint(7 / 2)   # 3.5\nprint(7 // 2)  # 3\nprint(7 % 2)   # 1\nprint(2 ** 3)  # 8'),
    M('What is 10 % 3 ?', ['3', '1', '0', '3.33'], 1, '% gives the remainder: 10 = 3×3 + 1'),
    M('What is 2 ** 4 ?', ['8', '6', '16', '24'], 2, '2×2×2×2 = 16'),
    M('What does this print?', ['5', '6', '5.0', '11'], 0, '5 + 3 = 8, then 8 - 3 = 5', 'x = 5\nx = x + 3\nx = x - 3\nprint(x)'),
    L('Shortcut: +=', '<code>x += 5</code> is the same as <code>x = x + 5</code>. Used everywhere for counters and scores.'),
    C('py', 'A rectangle is 7 wide and 4 tall. Store <code>area = width * height</code> and print it.', 'width = 7\nheight = 4\n', { out: '28' }, 'width = 7\nheight = 4\narea = width * height\nprint(area)', 'area = width * height then print(area)'),
  ]),
  LS('p3', 'Strings (text)', [
    L('f-strings', 'Put <code>f</code> before quotes and use <code>{ }</code> to drop variables into text.', 'name = "Akmal"\nprint(f"Hi {name}!")  # Hi Akmal!'),
    L('Handy string tools', '<code>len("hey")</code> → 3 (length)<br><code>"hey".upper()</code> → "HEY"<br><code>"hey"[0]</code> → "h" (counting starts at 0!)'),
    M('What is "python"[1] ?', ['p', 'y', 't', 'Error'], 1, 'Indexes start at 0: p=0, y=1.'),
    M('What is len("AI") ?', ['1', '2', '3', '0'], 1, 'Two characters: A and I.'),
    F('Fill in to print "Level 5"', 'lvl = 5\nprint(___"Level {___}")', ['f', 'lvl'], ['s', '"lvl"'], 'f-string with the variable name in braces.'),
    C('py', 'Use an f-string to print <b>Akmal is 21</b> using the variables.', 'name = "Akmal"\nage = 21\n', { out: 'Akmal is 21' }, 'name = "Akmal"\nage = 21\nprint(f"{name} is {age}")', 'print(f"{name} is {age}")'),
  ]),
  LS('p4', 'If / else decisions', [
    L('Making decisions', 'Code can choose what to do. Note the <b>colon</b> and the <b>indent</b> (4 spaces) — Python uses indentation to group code.', 'score = 85\nif score >= 50:\n    print("Pass")\nelse:\n    print("Fail")'),
    L('Comparisons', '<code>==</code> equal  <code>!=</code> not equal  <code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code><br>⚠️ <code>=</code> stores a value, <code>==</code> compares.<br>Combine with <code>and</code>, <code>or</code>, <code>not</code>.'),
    M('What prints?', ['Cold', 'Warm', 'Hot', 'Nothing'], 1, '25 is not > 30, but it is > 20 → Warm', 'temp = 25\nif temp > 30:\n    print("Hot")\nelif temp > 20:\n    print("Warm")\nelse:\n    print("Cold")'),
    M('Which checks if x equals 10?', ['x = 10', 'x == 10', 'x === 10', 'x := 10'], 1, '== compares; = assigns.'),
    O('Order the code to print "Adult" if age is 18+', ['age = 20', 'if age >= 18:', '    print("Adult")'], 'Variable first, then the if line, then the indented action.'),
    C('py', 'If <code>coins</code> is 100 or more print <b>Rich</b>, otherwise print <b>Broke</b>.', 'coins = 150\n', { out: 'Rich' }, 'coins = 150\nif coins >= 100:\n    print("Rich")\nelse:\n    print("Broke")', 'if coins >= 100: … else: … (remember the indents)'),
  ]),
  LS('p5', 'Lists & loops', [
    L('Lists', 'A <b>list</b> holds many values in order.', 'langs = ["Python", "JS", "Java"]\nprint(langs[0])     # Python\nprint(len(langs))   # 3\nlangs.append("TS")  # add to end'),
    L('for loops', 'A <b>loop</b> repeats code for every item.', 'for lang in langs:\n    print(lang)\n\nfor i in range(3):  # 0, 1, 2\n    print(i)'),
    M('What does range(4) give?', ['1,2,3,4', '0,1,2,3', '0,1,2,3,4', '4'], 1, 'range(n) starts at 0 and stops BEFORE n.'),
    M('What prints?', ['3', '6', '123', '0'], 1, 'total = 0+1+2+3 = 6', 'total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)'),
    F('Loop through each fruit', '___ fruit ___ fruits:\n    print(fruit)', ['for', 'in'], ['while', 'of'], 'for item in list:'),
    L('while loops', 'Repeats <b>while</b> a condition is true. Careful: if it never becomes false, it loops forever!', 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1'),
    C('py', 'Print the sum of all numbers in <code>nums</code> using a for loop.', 'nums = [4, 8, 15, 16, 23, 42]\ntotal = 0\n', { out: '108' }, 'nums = [4, 8, 15, 16, 23, 42]\ntotal = 0\nfor n in nums:\n    total += n\nprint(total)', 'for n in nums: total += n — then print(total) (not indented).'),
  ]),
  LS('p6', 'Functions', [
    L('Functions = reusable mini-programs', 'Define once with <code>def</code>, use many times. <code>return</code> sends a result back.', 'def greet(name):\n    return f"Hi {name}"\n\nprint(greet("Akmal"))'),
    M('What prints?', ['5', '10', '25', 'None'], 1, 'double(5) returns 5*2 = 10', 'def double(n):\n    return n * 2\nprint(double(5))'),
    M('What is "name" in def greet(name): ?', ['A parameter (input)', 'The return value', 'A loop', 'A list'], 0, 'Parameters are the inputs a function receives.'),
    C('py', 'Write a function <code>square(n)</code> that returns n × n.', 'def square(n):\n    ', { tests: 'assert square(3) == 9, "square(3) should be 9"\nassert square(10) == 100, "square(10) should be 100"' }, 'def square(n):\n    return n * n', 'return n * n'),
    C('py', 'Write <code>is_even(n)</code> that returns <code>True</code> if n is even, else <code>False</code>.', 'def is_even(n):\n    ', { tests: 'assert is_even(4) == True, "4 is even"\nassert is_even(7) == False, "7 is odd"' }, 'def is_even(n):\n    return n % 2 == 0', 'Even numbers have remainder 0 when divided by 2: n % 2 == 0'),
    C('py', 'Write <code>biggest(nums)</code> that returns the largest number in a list — without using max()!', 'def biggest(nums):\n    best = nums[0]\n    ', { tests: 'assert biggest([3, 9, 2]) == 9, "should be 9"\nassert biggest([-5, -1, -8]) == -1, "should be -1"' }, 'def biggest(nums):\n    best = nums[0]\n    for n in nums:\n        if n > best:\n            best = n\n    return best', 'Loop through nums; if n > best, set best = n. Return best at the end.'),
  ]),
  LS('p7', 'Dictionaries', [
    L('Dictionaries = key → value', 'Like a real dictionary: look up a <b>key</b>, get a <b>value</b>. Super common for data & APIs (JSON).', 'user = {"name": "Akmal", "xp": 120}\nprint(user["name"])  # Akmal\nuser["xp"] = 200     # update\nuser["city"] = "Colombo"  # add'),
    M('How do you get the age?', ['person.age', 'person["age"]', 'person(age)', 'person[age]'], 1, 'Use square brackets with the key in quotes.', 'person = {"age": 30}'),
    L('Looping a dict', '', 'for key, value in user.items():\n    print(key, value)'),
    C('py', 'Write <code>count_words(words)</code> that returns a dict of how many times each word appears.', 'def count_words(words):\n    counts = {}\n    for w in words:\n        ', { tests: 'assert count_words(["a","b","a"]) == {"a": 2, "b": 1}, "a should be 2, b should be 1"\nassert count_words([]) == {}, "empty list → empty dict"' }, 'def count_words(words):\n    counts = {}\n    for w in words:\n        counts[w] = counts.get(w, 0) + 1\n    return counts', 'counts.get(w, 0) gives the current count (or 0). Add 1 and store it back. Return counts at the end.'),
  ]),
  LS('p8', 'Errors & debugging', [
    L('Reading errors', 'Python errors (tracebacks) tell you the <b>line</b> and <b>type</b>:<br><b>SyntaxError</b> — typo in the code shape<br><b>NameError</b> — variable doesn\'t exist (typo?)<br><b>TypeError</b> — wrong type, e.g. "5" + 5<br><b>IndexError</b> — list position doesn\'t exist<br><b>KeyError</b> — dict key doesn\'t exist'),
    M('What error does this give?', ['NameError', 'TypeError', 'IndexError', 'No error'], 1, 'You can\'t add text and a number. Use int("5") + 5 or str(5).', 'print("5" + 5)'),
    M('What error does this give?', ['IndexError', 'KeyError', 'SyntaxError', 'No error'], 0, 'The list has positions 0,1,2 only.', 'nums = [1, 2, 3]\nprint(nums[3])'),
    L('try / except', 'Catch errors so your program doesn\'t crash.', 'try:\n    n = int("abc")\nexcept ValueError:\n    print("Not a number!")'),
    C('py', 'Write <code>safe_int(text)</code>: return int(text), but if that fails return 0.', 'def safe_int(text):\n    ', { tests: 'assert safe_int("42") == 42, "\'42\' → 42"\nassert safe_int("hello") == 0, "\'hello\' → 0"' }, 'def safe_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return 0', 'try: return int(text) / except ValueError: return 0'),
  ]),
  LS('p9', 'Classes (OOP)', [
    L('Objects bundle data + actions', 'A <b>class</b> is a blueprint. An <b>object</b> is a thing built from it. <code>self</code> means "this object".', 'class Player:\n    def __init__(self, name):\n        self.name = name\n        self.xp = 0\n\n    def gain(self, amount):\n        self.xp += amount\n\np = Player("Akmal")\np.gain(50)\nprint(p.xp)  # 50'),
    M('What is __init__ for?', ['Deleting objects', 'Setting up a new object', 'Printing', 'Looping'], 1, '__init__ runs automatically when you create an object.'),
    M('A class is like a…', ['Blueprint', 'Variable', 'Loop', 'Error'], 0, 'Blueprint (class) → houses (objects).'),
    C('py', 'Finish the <code>BankAccount</code> class: <code>deposit(x)</code> adds x to balance, <code>withdraw(x)</code> subtracts x.', 'class BankAccount:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, x):\n        pass\n\n    def withdraw(self, x):\n        pass\n', { tests: 'a = BankAccount()\na.deposit(100)\na.withdraw(30)\nassert a.balance == 70, f"balance should be 70, got {a.balance}"' }, 'class BankAccount:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, x):\n        self.balance += x\n\n    def withdraw(self, x):\n        self.balance -= x', 'Replace pass with self.balance += x (and -= x).'),
  ]),
]);
