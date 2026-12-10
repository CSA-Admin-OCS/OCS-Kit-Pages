---
layout: page
title: Lessons
description: Python, Java, and setup guides for learning to code with the OCS Kit.
permalink: /lessons/
search_exclude: true
---

Hands-on lessons built as Jupyter notebooks. Each lesson has a reference guide, worked examples you can run in the browser, practice hacks, and a short self-check.

<div class="ocs__hub-grid">
  <a class="ocs__hub-card" href="{{ '/jumpstart/' | relative_url }}" data-feature="lessons">
    <span class="ocs__hub-card-title">OCS JumpStart</span>
    <p>Learn how the Education Flask backend works through seven sprints of reading, quizzes, and hands-on practice.</p>
  </a>
  <a class="ocs__hub-card" href="{{ site.baseurl }}/lessons/python/">
    <span class="ocs__badge">Python</span>
    <span class="ocs__hub-card-title">Python: Algorithms and Programming</span>
    <p>Variables, data abstraction, expressions, strings, Booleans, conditionals, iteration, lists, procedures, libraries, simulations, and efficiency. Aligned with AP CSP Big Idea 3.</p>
  </a>
  <a class="ocs__hub-card" href="{{ site.baseurl }}/lessons/java/">
    <span class="ocs__badge">Java</span>
    <span class="ocs__hub-card-title">Java: Objects, Control Flow, Classes, Data</span>
    <p>Four units aligned with AP CSA: using objects and methods, selection and iteration, class creation, and data collections (arrays, ArrayLists, 2D arrays, searching, sorting, recursion).</p>
  </a>
  <a class="ocs__hub-card" href="{{ site.baseurl }}/guides/">
    <span class="ocs__badge">Guides</span>
    <span class="ocs__hub-card-title">Setup and Tools Guides</span>
    <p>Install your tools, use Git and GitHub, VS Code, Jupyter notebooks and kernels, build a GitHub Pages site, and get started with JavaScript.</p>
  </a>
</div>

## How the lessons work

- **Run code in the page.** Code blocks marked as runners can be edited and run in the browser. Python and Java runners call the kit's backend, so start the backend locally if a runner reports a network error.
- **Open the notebook.** Every lesson is a `.ipynb` file under `_notebooks/Lessons/`. Open it in VS Code or Jupyter to run the cells with a Python or Java kernel (see the [kernels guides]({{ site.baseurl }}/guides/)).
- **Practice.** Popcorn hacks are short in-lesson exercises; homework hacks are longer tasks to finish on your own.
