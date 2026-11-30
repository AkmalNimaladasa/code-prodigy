// Course part C: Git, SQL & Backend, DSA, ML, AI Engineering, Forward Deployed, System Design
T('git', 'Git & Terminal', '🌳', '#f05032', 'py', 'Every engineer uses these daily.', [
  LS('g1', 'Terminal', [
    L('The terminal', 'Type commands instead of clicking.', 'pwd        # where am I?\nls         # list files\ncd folder  # go into folder\ncd ..      # go up\nmkdir app  # make folder'),
    M('Which command lists files?', ['cd', 'ls', 'pwd', 'mkdir'], 1, 'ls = list.'),
    M('cd .. does what?', ['Deletes', 'Goes up one folder', 'Lists', 'Copies'], 1, '.. means the parent folder.'),
  ]),
  LS('g2', 'Git basics', [
    L('Git = save points for code', 'Git tracks every change so you can go back in time. GitHub stores it online.', 'git init                 # start tracking\ngit add .                # stage changes\ngit commit -m "msg"      # save point\ngit push                 # upload to GitHub'),
    O('Order the steps to save & upload', ['git add .', 'git commit -m "add login"', 'git push'], 'add → commit → push'),
    M('What does git commit do?', ['Uploads to GitHub', 'Creates a save point', 'Deletes files', 'Downloads code'], 1, 'Commits are snapshots. push uploads them.'),
    L('Branches & pull requests', 'A <b>branch</b> is a parallel copy to try changes safely. A <b>pull request (PR)</b> asks teammates to review & merge it.', 'git checkout -b new-feature\n# ...edit...\ngit push -u origin new-feature\n# open a PR on GitHub'),
    M('Why use branches?', ['Work safely without breaking main', 'Make code faster', 'Delete history', 'Add sound'], 0, 'main stays stable while you experiment.'),
    LAB('Your first GitHub repo', 'You can do this on your phone in the GitHub app/website!', [['GitHub', 'https://github.com/new'], ['Git tutorial game', 'https://learngitbranching.js.org/']], ['Create a repo called hello-world', 'Add a README.md with your name', 'Edit it and commit the change', 'Play Learn Git Branching levels 1-4']),
  ]),
]);

T('back', 'Backend & SQL', '🗄️', '#336791', 'sql', 'Servers, databases, APIs — the engine room.', [
  LS('b1', 'SQL databases', [
    L('Databases store data in tables', 'SQL talks to databases. A table has <b>rows</b> (records) and <b>columns</b> (fields).', 'SELECT name, xp FROM users\nWHERE xp > 100\nORDER BY xp DESC;'),
    M('Which keyword picks columns?', ['FROM', 'SELECT', 'WHERE', 'TABLE'], 1, 'SELECT columns FROM table WHERE condition.'),
    M('WHERE is used to…', ['Filter rows', 'Sort', 'Make tables', 'Delete DB'], 0, 'WHERE keeps rows matching the condition.'),
    C('sql', 'Table <code>users(name, xp)</code> exists. Get the <b>names</b> of users with xp greater than 50.', 'SELECT ', { sql: "CREATE TABLE users(name TEXT, xp INT); INSERT INTO users VALUES ('Akmal',120),('Sam',30),('Ana',80);", expect: [['Akmal'], ['Ana']] }, 'SELECT name FROM users WHERE xp > 50;', 'SELECT name FROM users WHERE xp > 50;'),
    C('sql', 'Count how many users there are.', '', { sql: "CREATE TABLE users(name TEXT, xp INT); INSERT INTO users VALUES ('Akmal',120),('Sam',30),('Ana',80);", expect: [[3]] }, 'SELECT COUNT(*) FROM users;', 'SELECT COUNT(*) FROM users;'),
    L('INSERT, UPDATE, DELETE', '', "INSERT INTO users (name, xp) VALUES ('Zed', 0);\nUPDATE users SET xp = 200 WHERE name = 'Zed';\nDELETE FROM users WHERE name = 'Zed';"),
    L('JOIN tables', 'Combine related tables using a shared id.', 'SELECT users.name, orders.total\nFROM users\nJOIN orders ON orders.user_id = users.id;'),
    C('sql', 'Show each user\'s name and their order total (JOIN users and orders on user_id). Order by total.', '', { sql: "CREATE TABLE users(id INT, name TEXT); CREATE TABLE orders(user_id INT, total INT); INSERT INTO users VALUES (1,'Akmal'),(2,'Ana'); INSERT INTO orders VALUES (1,50),(2,20);", expect: [['Ana', 20], ['Akmal', 50]] }, 'SELECT users.name, orders.total FROM users JOIN orders ON orders.user_id = users.id ORDER BY orders.total;', 'SELECT users.name, orders.total FROM users JOIN orders ON orders.user_id = users.id ORDER BY orders.total;'),
  ]),
  LS('b2', 'APIs & HTTP', [
    L('How the web works', 'Your phone (the <b>client</b>) sends a <b>request</b> to a <b>server</b>, which sends a <b>response</b>.<br><br><b>GET</b> read · <b>POST</b> create · <b>PUT/PATCH</b> update · <b>DELETE</b> remove'),
    M('Which HTTP method creates new data?', ['GET', 'POST', 'DELETE', 'HEAD'], 1, 'POST sends new data to the server.'),
    L('Status codes', '<b>200</b> OK · <b>201</b> Created · <b>400</b> Bad request · <b>401</b> Not logged in · <b>403</b> Forbidden · <b>404</b> Not found · <b>500</b> Server crashed'),
    M('You visit a page that doesn\'t exist. Status?', ['200', '404', '500', '301'], 1, '404 Not Found.'),
    M('The server code crashed. Status?', ['200', '404', '500', '201'], 2, '5xx = server error.'),
    L('A tiny API server (Node + Express)', '', 'const express = require("express");\nconst app = express();\n\napp.get("/hello", (req, res) => {\n  res.json({ msg: "Hi Akmal" });\n});\n\napp.listen(3000);'),
    L('Same in Python (FastAPI)', 'FastAPI is the favourite for AI backends.', 'from fastapi import FastAPI\napp = FastAPI()\n\n@app.get("/hello")\ndef hello():\n    return {"msg": "Hi Akmal"}'),
    M('What does res.json() send back?', ['HTML', 'JSON data', 'A file', 'Nothing'], 1, 'APIs return JSON.'),
  ]),
  LS('b3', 'Full stack picture', [
    L('The full stack', '🎨 <b>Frontend</b> — React/HTML/CSS (what users see)<br>⚙️ <b>Backend</b> — Node/Python/Java (logic, APIs)<br>🗄️ <b>Database</b> — PostgreSQL, MongoDB<br>☁️ <b>Cloud/DevOps</b> — AWS, Docker, CI/CD<br>🔐 <b>Auth</b> — login, passwords (hashed!), tokens'),
    M('Where should passwords be stored?', ['Plain text in DB', 'Hashed in DB', 'In the frontend', 'In a cookie as text'], 1, 'Always hash (bcrypt/scrypt/argon2). Never store plain passwords.'),
    M('Which part does the user see?', ['Database', 'Frontend', 'Backend', 'Server logs'], 1, 'Frontend = UI.'),
    L('Docker', 'Docker packages your app + everything it needs into a <b>container</b> that runs the same everywhere. "Works on my machine" → works everywhere.'),
    LAB('Build a full-stack app (desktop)', 'Follow a real project end to end.', [['The Odin Project (free full-stack course)', 'https://www.theodinproject.com/'], ['FastAPI tutorial', 'https://fastapi.tiangolo.com/tutorial/'], ['freeCodeCamp', 'https://www.freecodecamp.org/']], ['Build a to-do API with FastAPI or Express', 'Store to-dos in SQLite/Postgres', 'Make a React frontend that calls it', 'Deploy free on Render or Vercel', 'Push it to GitHub & add to your portfolio']),
  ]),
]);

T('dsa', 'Algorithms', '🧩', '#a560e8', 'py', 'Data structures & algorithms — crack coding interviews.', [
  LS('d1', 'Big O', [
    L('How fast is your code?', '<b>Big O</b> describes how time grows as input grows.<br><b>O(1)</b> instant · <b>O(log n)</b> binary search · <b>O(n)</b> one loop · <b>O(n log n)</b> good sorting · <b>O(n²)</b> loop in loop (slow!)'),
    M('A single loop over n items is…', ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'], 1, 'Work grows linearly with n.'),
    M('A loop inside a loop (both over n) is…', ['O(n)', 'O(n²)', 'O(1)', 'O(2n)'], 1, 'n × n.'),
    M('Looking up a key in a dict/hash map is about…', ['O(1)', 'O(n)', 'O(n²)', 'O(n!)'], 0, 'Hash maps are near-instant. Interview secret weapon!'),
  ]),
  LS('d2', 'Classic problems', [
    C('py', 'Write <code>reverse(s)</code> returning the string reversed.', 'def reverse(s):\n    ', { tests: 'assert reverse("abc") == "cba", "abc → cba"\nassert reverse("") == "", "empty"' }, 'def reverse(s):\n    return s[::-1]', 'Python trick: s[::-1]'),
    C('py', 'Write <code>is_palindrome(s)</code>: True if s reads the same backwards.', 'def is_palindrome(s):\n    ', { tests: 'assert is_palindrome("racecar") == True, "racecar"\nassert is_palindrome("hello") == False, "hello"' }, 'def is_palindrome(s):\n    return s == s[::-1]', 'Compare s with s[::-1]'),
    C('py', '<b>Two Sum</b> (famous interview Q): return the indexes of two numbers that add up to target.', 'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        ', { tests: 'assert sorted(two_sum([2,7,11,15], 9)) == [0,1], "[2,7,11,15], 9 → [0,1]"\nassert sorted(two_sum([3,2,4], 6)) == [1,2], "[3,2,4], 6 → [1,2]"' }, 'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i', 'For each n, check if (target - n) is already in seen. If yes, return both indexes. Otherwise store seen[n] = i.'),
    L('Binary search', 'In a <b>sorted</b> list, check the middle, throw away half, repeat. O(log n) — 1 billion items in ~30 steps!', 'def search(arr, x):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == x: return mid\n        if arr[mid] < x: lo = mid + 1\n        else: hi = mid - 1\n    return -1'),
    M('Binary search requires the list to be…', ['Short', 'Sorted', 'Strings', 'Empty'], 1, 'It relies on order to discard halves.'),
    C('py', 'Write <code>fib(n)</code>: the nth Fibonacci number (fib(0)=0, fib(1)=1, each next = sum of previous two).', 'def fib(n):\n    ', { tests: 'assert fib(0) == 0\nassert fib(1) == 1\nassert fib(10) == 55, "fib(10) should be 55"' }, 'def fib(n):\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a', 'Keep a, b = 0, 1. Loop n times: a, b = b, a + b. Return a.'),
  ]),
  LS('d3', 'Data structures', [
    L('The core structures', '<b>Array/List</b> — ordered items<br><b>Hash map</b> — key → value<br><b>Stack</b> — last in, first out (undo button)<br><b>Queue</b> — first in, first out (a line at a shop)<br><b>Tree</b> — hierarchy (folders, the DOM)<br><b>Graph</b> — connections (maps, social networks)'),
    M('The browser Back button behaves like a…', ['Queue', 'Stack', 'Tree', 'Hash map'], 1, 'Last page visited is first to go back to.'),
    M('Google Maps roads are best modelled as a…', ['Graph', 'Stack', 'String', 'Queue'], 0, 'Places = nodes, roads = edges.'),
    C('py', 'Write <code>valid_brackets(s)</code> using a stack: True if every ( has a matching ).', 'def valid_brackets(s):\n    stack = []\n    for ch in s:\n        ', { tests: 'assert valid_brackets("(())") == True\nassert valid_brackets("(()") == False\nassert valid_brackets(")(") == False' }, 'def valid_brackets(s):\n    stack = []\n    for ch in s:\n        if ch == "(":\n            stack.append(ch)\n        elif ch == ")":\n            if not stack:\n                return False\n            stack.pop()\n    return len(stack) == 0', 'On "(" append. On ")" if stack empty return False, else pop. At the end return len(stack) == 0.'),
    LAB('Daily interview practice', 'Do 1 problem a day. LeetCode works on mobile.', [['NeetCode 150 roadmap', 'https://neetcode.io/roadmap'], ['LeetCode', 'https://leetcode.com/problemset/']], ['Solve Two Sum on LeetCode', 'Follow NeetCode Arrays & Hashing', 'Aim for 1 problem/day — keep the streak!']),
  ]),
]);

T('ml', 'Machine Learning', '🧠', '#ff4b4b', 'py', 'Teach computers to learn from data.', [
  LS('m1', 'What is ML?', [
    L('Learning from examples', 'Normal code: <b>you</b> write the rules.<br>Machine learning: you give <b>examples</b>, the computer <b>learns the rules</b>.<br><br>e.g. show 10,000 emails labelled spam/not-spam → model learns to spot spam.'),
    L('3 kinds of ML', '<b>Supervised</b> — learn from labelled examples (price prediction, spam)<br><b>Unsupervised</b> — find patterns with no labels (customer groups)<br><b>Reinforcement</b> — learn by trial & reward (game AIs, robots)'),
    M('Predicting house prices from labelled past sales is…', ['Supervised', 'Unsupervised', 'Reinforcement', 'Not ML'], 0, 'You have the correct answers (prices) to learn from.'),
    M('Grouping customers with no labels is…', ['Supervised', 'Unsupervised', 'Reinforcement', 'SQL'], 1, 'Clustering finds structure on its own.'),
    L('Key words', '<b>Features</b> — inputs (size, rooms)<br><b>Label</b> — the answer (price)<br><b>Training</b> — model learns from data<br><b>Model</b> — the learned pattern<br><b>Prediction/inference</b> — using the model on new data'),
    M('In predicting price from size & rooms, "size" is a…', ['Label', 'Feature', 'Model', 'Loss'], 1, 'Features are inputs; price is the label.'),
    L('Regression vs classification', '<b>Regression</b> → predicts a number (price, temperature)<br><b>Classification</b> → predicts a category (cat/dog, spam/not)'),
    M('Predicting if an image is a cat or dog is…', ['Regression', 'Classification', 'Clustering', 'Sorting'], 1, 'Categories → classification.'),
  ]),
  LS('m2', 'Data with NumPy & Pandas', [
    L('NumPy = fast maths on arrays', '', 'import numpy as np\na = np.array([1, 2, 3])\nprint(a * 2)       # [2 4 6]\nprint(a.mean())    # 2.0'),
    L('Pandas = spreadsheets in Python', '', 'import pandas as pd\ndf = pd.read_csv("houses.csv")\ndf.head()              # first rows\ndf["price"].mean()     # average price\ndf[df["rooms"] > 3]    # filter'),
    M('Which library is "Excel for Python"?', ['NumPy', 'Pandas', 'Flask', 'React'], 1, 'Pandas DataFrames are like spreadsheets.'),
    C('py', 'Write <code>mean(nums)</code> that returns the average (no libraries).', 'def mean(nums):\n    ', { tests: 'assert mean([2,4,6]) == 4\nassert mean([1,2]) == 1.5' }, 'def mean(nums):\n    return sum(nums) / len(nums)', 'sum(nums) / len(nums)'),
    C('py', 'Normalise data: write <code>scale(nums)</code> mapping min→0 and max→1. (Min-max scaling, used before training.)', 'def scale(nums):\n    lo, hi = min(nums), max(nums)\n    ', { tests: 'assert scale([0,5,10]) == [0.0,0.5,1.0], "[0,5,10] → [0,0.5,1]"' }, 'def scale(nums):\n    lo, hi = min(nums), max(nums)\n    return [(n - lo) / (hi - lo) for n in nums]', 'return [(n - lo) / (hi - lo) for n in nums]'),
  ]),
  LS('m3', 'Your first model', [
    L('Linear regression', 'Fit a straight line: <code>y = w·x + b</code>. <b>w</b> = weight (slope), <b>b</b> = bias. Training finds the best w and b.'),
    L('Loss = how wrong', 'The <b>loss</b> measures error. Mean Squared Error: average of (prediction − real)². Training = make loss small.'),
    C('py', 'Write <code>mse(preds, real)</code>: mean of squared differences.', 'def mse(preds, real):\n    ', { tests: 'assert mse([1,2],[1,2]) == 0\nassert mse([2,4],[1,2]) == 2.5, "((1)²+(2)²)/2 = 2.5"' }, 'def mse(preds, real):\n    return sum((p - r) ** 2 for p, r in zip(preds, real)) / len(real)', 'sum((p - r) ** 2 for p, r in zip(preds, real)) / len(real)'),
    L('Gradient descent', 'Imagine walking downhill in fog: feel the slope, step down, repeat. That\'s how models learn — nudge weights in the direction that lowers the loss.', 'w = w - learning_rate * gradient'),
    M('If the learning rate is way too big…', ['Training is perfect', 'Training jumps around / explodes', 'Nothing changes', 'Model gets smaller'], 1, 'Too big steps overshoot the valley.'),
    C('py', 'Train a model! Fill in the loop to learn <code>w</code> so that y ≈ w·x (true w is 3). Return w.', 'def train():\n    xs = [1, 2, 3, 4]\n    ys = [3, 6, 9, 12]\n    w = 0.0\n    lr = 0.01\n    for step in range(500):\n        grad = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)\n        # update w here\n        \n    return w', { tests: 'w = train()\nassert abs(w - 3) < 0.01, f"w should be ~3, got {w}"' }, 'def train():\n    xs = [1, 2, 3, 4]\n    ys = [3, 6, 9, 12]\n    w = 0.0\n    lr = 0.01\n    for step in range(500):\n        grad = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)\n        w = w - lr * grad\n    return w', 'w = w - lr * grad (indented inside the for loop)'),
    L('scikit-learn: ML in 4 lines', '', 'from sklearn.linear_model import LinearRegression\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)\nmodel.predict(X_test)'),
    M('What does model.fit() do?', ['Predicts', 'Trains on data', 'Deletes data', 'Plots'], 1, 'fit = train.'),
  ]),
  LS('m4', 'Evaluating models', [
    L('Train / test split', 'Never test on data you trained on — that\'s like seeing exam answers. Split e.g. 80% train, 20% test.'),
    L('Overfitting', '<b>Overfitting</b> = memorised training data, fails on new data (great train score, bad test score).<br><b>Underfitting</b> = too simple, bad at both.<br>Fixes: more data, simpler model, regularisation, dropout.'),
    M('99% train accuracy, 60% test accuracy means…', ['Underfitting', 'Overfitting', 'Perfect', 'Data leak fixed'], 1, 'Huge gap = memorising.'),
    L('Metrics', '<b>Accuracy</b> — % correct<br><b>Precision</b> — of predicted positives, how many were right<br><b>Recall</b> — of actual positives, how many we caught<br>For rare diseases, recall matters a lot!'),
    M('A cancer test that misses real cases has low…', ['Precision', 'Recall', 'Loss', 'Speed'], 1, 'Recall = catching the actual positives.'),
    C('py', 'Write <code>accuracy(preds, labels)</code> → fraction correct.', 'def accuracy(preds, labels):\n    ', { tests: 'assert accuracy([1,0,1,1],[1,0,0,1]) == 0.75' }, 'def accuracy(preds, labels):\n    return sum(p == l for p, l in zip(preds, labels)) / len(labels)', 'Count where p == l, divide by len(labels).'),
  ]),
  LS('m5', 'Neural networks & deep learning', [
    L('Neurons', 'A neuron: multiply inputs by weights, add bias, pass through an <b>activation</b> (e.g. ReLU: max(0, x)). Stack many in <b>layers</b> → a neural network. Many layers → <b>deep learning</b>.'),
    C('py', 'Write <code>relu(x)</code> and <code>neuron(inputs, weights, bias)</code> = relu(sum(i*w) + bias).', 'def relu(x):\n    \n\ndef neuron(inputs, weights, bias):\n    ', { tests: 'assert relu(-3) == 0 and relu(2) == 2\nassert neuron([1,2],[0.5,0.5],0) == 1.5\nassert neuron([1,1],[-1,-1],0) == 0' }, 'def relu(x):\n    return max(0, x)\n\ndef neuron(inputs, weights, bias):\n    return relu(sum(i * w for i, w in zip(inputs, weights)) + bias)', 'relu: return max(0, x). neuron: relu(sum(i * w for i, w in zip(inputs, weights)) + bias)'),
    L('Types of networks', '<b>CNN</b> — images<br><b>RNN/LSTM</b> — sequences (older)<br><b>Transformer</b> — the architecture behind GPT, Claude, Gemini. Uses <b>attention</b> to weigh which words matter.'),
    M('Which architecture powers ChatGPT & Claude?', ['CNN', 'Transformer', 'Decision tree', 'K-means'], 1, '"Attention is all you need" (2017).'),
    L('PyTorch', 'The most popular deep learning library (research + industry).', 'import torch.nn as nn\nmodel = nn.Sequential(\n    nn.Linear(784, 128),\n    nn.ReLU(),\n    nn.Linear(128, 10),\n)'),
    LAB('Train a neural net (desktop/laptop)', 'Google Colab gives you a FREE GPU in the browser. Best on a PC (phone screens are tiny), but it does open on mobile.', [['Google Colab', 'https://colab.research.google.com/'], ['TensorFlow Playground (works on phone!)', 'https://playground.tensorflow.org/'], ['fast.ai course (free)', 'https://course.fast.ai/'], ['Kaggle Learn', 'https://www.kaggle.com/learn']], ['📱 Play with TensorFlow Playground on your phone', 'Open Colab, Runtime → Change runtime → GPU', 'Train an MNIST digit classifier (PyTorch tutorial)', 'Do Kaggle Titanic competition', 'Start fast.ai lesson 1']),
  ]),
]);

T('ai', 'AI Engineering', '🤖', '#00c2a8', 'py', 'Build real products with LLMs: prompts, RAG, agents.', [
  LS('a1', 'LLMs explained', [
    L('What is an LLM?', 'A <b>Large Language Model</b> (Claude, GPT, Gemini, Llama) predicts the next <b>token</b> (word-piece) over and over. Trained on huge amounts of text, it learns language, facts and reasoning patterns.'),
    L('Key terms', '<b>Token</b> — ~¾ of a word; you pay per token<br><b>Context window</b> — how much text it can see at once<br><b>Temperature</b> — randomness (0 = focused, 1 = creative)<br><b>Hallucination</b> — confident but wrong answer<br><b>System prompt</b> — hidden instructions setting behaviour'),
    M('An LLM confidently invents a fake fact. This is…', ['A token', 'Hallucination', 'Fine-tuning', 'Overflow'], 1, 'Fix with grounding (RAG), citations, and evaluation.'),
    M('For consistent, factual answers set temperature…', ['Low (≈0)', 'High (≈1)', 'Negative', 'It doesn\'t matter'], 0, 'Low temperature = less randomness.'),
    M('APIs usually charge you per…', ['Minute', 'Token', 'Image', 'User'], 1, 'Input + output tokens.'),
  ]),
  LS('a2', 'Prompt engineering', [
    L('Good prompts', '1. Give a <b>role</b> & context<br>2. Be <b>specific</b> about the task<br>3. Show <b>examples</b> (few-shot)<br>4. Specify the <b>output format</b> (e.g. JSON)<br>5. Let it <b>think step by step</b> for hard problems'),
    M('Which prompt is best?', ['"Write something about dogs"', '"You are a vet. In 3 bullet points, explain how often a 2-year-old Labrador should eat. Plain English."', '"dogs?"', '"Tell me everything"'], 1, 'Role + specific task + format.'),
    M('Giving the model 2-3 worked examples in the prompt is called…', ['Zero-shot', 'Few-shot', 'Fine-tuning', 'RAG'], 1, 'Few-shot prompting.'),
    L('Calling an LLM from code', '', 'import anthropic\nclient = anthropic.Anthropic()\nmsg = client.messages.create(\n    model="claude-haiku-5-5",\n    max_tokens=300,\n    system="You are a helpful tutor.",\n    messages=[{"role": "user", "content": "Explain APIs simply"}],\n)\nprint(msg.content[0].text)'),
    M('Where do the user\'s questions go?', ['system', 'messages', 'max_tokens', 'model'], 1, 'messages holds the conversation turns.'),
    C('py', 'Build a prompt template! Write <code>make_prompt(topic, level)</code> returning exactly: <code>Explain {topic} to a {level} in 3 bullet points.</code>', 'def make_prompt(topic, level):\n    ', { tests: 'assert make_prompt("APIs","beginner") == "Explain APIs to a beginner in 3 bullet points."' }, 'def make_prompt(topic, level):\n    return f"Explain {topic} to a {level} in 3 bullet points."', 'Use an f-string.'),
  ]),
  LS('a3', 'RAG & embeddings', [
    L('Embeddings', 'An <b>embedding</b> turns text into a list of numbers (a vector). Similar meanings → nearby vectors. "dog" is close to "puppy", far from "tax".'),
    L('RAG = Retrieval-Augmented Generation', 'LLMs don\'t know YOUR data. RAG fixes that:<br>1️⃣ Split docs into <b>chunks</b> → embed them → store in a <b>vector database</b><br>2️⃣ On a question, embed it, <b>retrieve</b> the most similar chunks<br>3️⃣ Put those chunks in the prompt → LLM answers <b>grounded</b> in your data'),
    O('Order the RAG pipeline', ['Chunk the documents', 'Embed chunks & store in vector DB', 'Embed the user question', 'Retrieve most similar chunks', 'Send chunks + question to the LLM'], 'Index first, then retrieve, then generate.'),
    M('RAG mainly reduces…', ['Cost to zero', 'Hallucinations on private/new data', 'Need for code', 'Latency to 0'], 1, 'Answers are grounded in retrieved sources.'),
    C('py', 'Similarity search core! Write <code>cosine(a, b)</code> = dot(a,b) / (|a|·|b|).', 'import math\n\ndef cosine(a, b):\n    ', { tests: 'assert abs(cosine([1,0],[1,0]) - 1) < 1e-9, "same direction → 1"\nassert abs(cosine([1,0],[0,1])) < 1e-9, "perpendicular → 0"' }, 'import math\n\ndef cosine(a, b):\n    dot = sum(x * y for x, y in zip(a, b))\n    na = math.sqrt(sum(x * x for x in a))\n    nb = math.sqrt(sum(y * y for y in b))\n    return dot / (na * nb)', 'dot = sum(x*y ...); norms = math.sqrt(sum(x*x ...)); return dot / (na * nb)'),
    C('py', 'Write <code>top_match(query_vec, docs)</code>: docs is a dict name→vector; return the name with highest cosine similarity. (cosine is given.)', 'import math\ndef cosine(a, b):\n    d = sum(x*y for x, y in zip(a, b))\n    return d / (math.sqrt(sum(x*x for x in a)) * math.sqrt(sum(y*y for y in b)))\n\ndef top_match(query_vec, docs):\n    ', { tests: 'docs = {"pets": [1, 0.9], "tax": [-1, 0.1]}\nassert top_match([1, 1], docs) == "pets"' }, 'import math\ndef cosine(a, b):\n    d = sum(x*y for x, y in zip(a, b))\n    return d / (math.sqrt(sum(x*x for x in a)) * math.sqrt(sum(y*y for y in b)))\n\ndef top_match(query_vec, docs):\n    return max(docs, key=lambda name: cosine(query_vec, docs[name]))', 'return max(docs, key=lambda name: cosine(query_vec, docs[name]))'),
  ]),
  LS('a4', 'Agents & tools', [
    L('AI agents', 'An <b>agent</b> is an LLM in a loop that can use <b>tools</b> (search, run code, call APIs) to reach a goal:<br>think → pick tool → see result → repeat → answer.<br><br>You\'re using one right now (Hermes)!'),
    L('Tool / function calling', 'You describe tools as JSON schemas; the model replies with which tool to call and the arguments. Your code runs it and returns the result.', 'tools = [{\n  "name": "get_weather",\n  "description": "Weather for a city",\n  "input_schema": {"type": "object",\n    "properties": {"city": {"type": "string"}}}\n}]'),
    M('Who actually executes the tool?', ['The LLM itself', 'Your code', 'The user', 'Nobody'], 1, 'The model only requests; your program runs it.'),
    C('py', 'Write a mini tool router <code>run_tool(call)</code>: call is a dict like {"name": "add", "args": {"a":2,"b":3}}. Support "add" and "upper" (args {"text"}).', 'def run_tool(call):\n    name = call["name"]\n    args = call["args"]\n    ', { tests: 'assert run_tool({"name":"add","args":{"a":2,"b":3}}) == 5\nassert run_tool({"name":"upper","args":{"text":"hi"}}) == "HI"' }, 'def run_tool(call):\n    name = call["name"]\n    args = call["args"]\n    if name == "add":\n        return args["a"] + args["b"]\n    if name == "upper":\n        return args["text"].upper()', 'if name == "add": return args["a"] + args["b"]; if name == "upper": return args["text"].upper()'),
    L('MCP', '<b>Model Context Protocol</b> is a standard way to plug tools/data into AI apps (like USB for AI). Write a tool once, use it in Claude, IDEs, agents.'),
    M('Which is NOT a good agent safety practice?', ['Ask before deleting things', 'Limit tool permissions', 'Give the agent all passwords in the prompt', 'Log tool calls'], 2, 'Never put secrets in prompts; use scoped credentials.'),
  ]),
  LS('a5', 'Shipping AI to production', [
    L('Evals = tests for AI', 'LLM output varies, so you build <b>evals</b>: a set of inputs + expected qualities, scored automatically (exact match, rules, or an LLM judge). Run them every time you change a prompt or model.'),
    M('You changed the prompt. How do you know it\'s better?', ['Vibes', 'Run your eval set and compare scores', 'Ask once', 'Ship it'], 1, 'Evals turn vibes into numbers.'),
    L('Cost & latency', 'Pick the <b>cheapest model that passes your evals</b>. Cache repeated prompts, stream responses, cap max_tokens, set budgets.'),
    M('Best way to cut AI cost?', ['Always use the biggest model', 'Use the smallest model that passes evals', 'Remove max_tokens', 'Send whole databases each time'], 1, 'Small/fast models are often 10-50× cheaper.'),
    L('Fine-tuning vs RAG vs prompting', 'Try in this order:<br>1. <b>Prompting</b> — cheapest, fastest<br>2. <b>RAG</b> — add knowledge<br>3. <b>Fine-tuning</b> — change style/behaviour at scale'),
    C('py', 'Write an eval! <code>score(outputs, expected)</code> returns fraction of outputs that CONTAIN the expected keyword (case-insensitive).', 'def score(outputs, expected):\n    ', { tests: 'assert score(["Paris is the capital","I dunno"],["paris","london"]) == 0.5' }, 'def score(outputs, expected):\n    hits = sum(e.lower() in o.lower() for o, e in zip(outputs, expected))\n    return hits / len(outputs)', 'sum(e.lower() in o.lower() for o, e in zip(outputs, expected)) / len(outputs)'),
    LAB('Build your first AI app (desktop)', 'Get a free/cheap API key and build a chatbot over your own notes.', [['Anthropic docs', 'https://docs.anthropic.com/'], ['Hugging Face course (free)', 'https://huggingface.co/learn'], ['DeepLearning.AI short courses (free)', 'https://www.deeplearning.ai/short-courses/'], ['Google Gemini free API', 'https://aistudio.google.com/']], ['Get a Gemini free API key (AI Studio)', 'Call the model from Python', 'Build a RAG bot over 5 of your PDFs', 'Write 10 evals for it', 'Deploy it with FastAPI + a simple web UI']),
  ]),
]);

T('fde', 'Forward Deployed', '🎯', '#ff9600', 'py', 'Embed with customers, ship AI that solves real problems.', [
  LS('f1', 'The FDE role', [
    L('What is a Forward Deployed Engineer?', 'Made famous by Palantir, now at OpenAI, Anthropic & AI startups. FDEs <b>sit with customers</b>, understand their messy real problem, and <b>build + deploy</b> a working solution fast — part engineer, part consultant, part product manager.'),
    M('An FDE\'s main job is to…', ['Only write research papers', 'Turn a customer\'s real problem into working deployed software', 'Do sales calls only', 'Design logos'], 1, 'Engineering + customer obsession.'),
    L('FDE skills', '🧠 Full-stack + AI engineering<br>🗣️ Discovery: ask great questions<br>⚡ Ship prototypes in days<br>🔌 Integrate with ugly real systems (CSVs, old APIs, SSO)<br>📊 Measure impact in the customer\'s numbers<br>🔐 Security & data privacy'),
  ]),
  LS('f2', 'Discovery & scoping', [
    L('Ask before you build', 'Great questions:<br>• What does success look like in numbers?<br>• Walk me through how you do this today.<br>• Where does the data live? Who owns it?<br>• What happens if the AI is wrong?<br>• Who uses this daily?'),
    M('A client says "we want AI". Best first move?', ['Start coding a chatbot', 'Ask what problem & metric they want to improve', 'Quote a price', 'Fine-tune a model'], 1, 'Problem first, tech second.'),
    M('The AI will approve refunds. Most important question?', ['What colour is the UI?', 'What happens when it\'s wrong & who reviews?', 'Which font?', 'How many emojis?'], 1, 'Design for failure: human review, limits, audit logs.'),
    O('Order a typical FDE engagement', ['Discovery with users', 'Define success metric', 'Build a quick prototype', 'Test with real data & users', 'Deploy, monitor, iterate'], 'Learn → measure → build → test → ship.'),
  ]),
  LS('f3', 'Real-world delivery', [
    L('Integration reality', 'Customer data is messy: CSV exports, PDFs, legacy SQL, spreadsheets. You\'ll clean data, write connectors, handle auth (OAuth, API keys), and respect privacy (PII redaction).'),
    C('py', 'Clean customer data! Write <code>clean_phone(s)</code>: keep only digits from a phone string.', 'def clean_phone(s):\n    ', { tests: 'assert clean_phone("+94 (77) 123-4567") == "94771234567"' }, 'def clean_phone(s):\n    return "".join(ch for ch in s if ch.isdigit())', '"".join(ch for ch in s if ch.isdigit())'),
    C('py', 'Privacy! Write <code>redact_email(text)</code> replacing any email with [EMAIL] using regex.', 'import re\n\ndef redact_email(text):\n    ', { tests: 'assert redact_email("mail akmal@x.com now") == "mail [EMAIL] now"' }, 'import re\n\ndef redact_email(text):\n    return re.sub(r"\\S+@\\S+\\.\\S+", "[EMAIL]", text)', 're.sub(r"\\S+@\\S+\\.\\S+", "[EMAIL]", text)'),
    M('Before sending customer data to an LLM API you should…', ['Check data agreements & redact sensitive info', 'Send everything', 'Post it publicly', 'Email it to yourself'], 0, 'Privacy & compliance first.'),
    L('Demo → production', 'A demo works once. Production needs: error handling, logging, monitoring, evals, rate limits, cost caps, auth, rollback plans and documentation the customer can maintain.'),
    M('Which one shows real impact to a customer?', ['"It uses GPT"', '"Support tickets resolved 40% faster"', '"It has dark mode"', '"1,000 lines of code"'], 1, 'Speak in their business metrics.'),
  ]),
]);

T('sys', 'System Design', '🏗️', '#1cb0f6', 'py', 'Design apps for millions of users. Senior-level thinking.', [
  LS('y1', 'Scaling basics', [
    L('Building blocks', '<b>Load balancer</b> — spreads traffic across servers<br><b>Cache</b> (Redis) — store hot data in memory<br><b>CDN</b> — serve images/files near users<br><b>Database replicas</b> — copies for reading<br><b>Queue</b> (Kafka, SQS) — do slow work in the background<br><b>Microservices</b> — split a big app into small services'),
    M('Your homepage is slow because the DB is hit every time. Add a…', ['Cache', 'Bigger logo', 'Second frontend', 'Longer timeout'], 0, 'Cache repeated reads.'),
    M('Sending 1M emails shouldn\'t block a user request. Use a…', ['Queue + background workers', 'Bigger button', 'Loop in the request', 'CSS'], 0, 'Queues decouple slow work.'),
    M('Vertical scaling means…', ['More servers', 'A bigger server', 'More users', 'Fewer bugs'], 1, 'Vertical = bigger machine. Horizontal = more machines.'),
    L('How to answer a design interview', '1. Clarify requirements & scale<br>2. Estimate (users, requests/sec, storage)<br>3. Draw high-level boxes<br>4. Deep dive on the hard parts<br>5. Discuss trade-offs & failures'),
    LAB('Go deeper', 'Free resources used by FAANG candidates.', [['System Design Primer (GitHub)', 'https://github.com/donnemartin/system-design-primer'], ['ByteByteGo (YouTube)', 'https://www.youtube.com/@ByteByteGo']], ['Read the Primer intro', 'Design a URL shortener on paper', 'Design an AI chat app with RAG for 1M users']),
  ]),
]);
