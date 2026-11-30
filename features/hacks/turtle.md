---
layout: opencs
title: RPG
permalink: /turtle
---

<link rel="stylesheet" href="{{ '/assets/css/pages/features/hacks/turtle.css' | relative_url }}">

<div id="gameContainer">
    <canvas id='gameCanvas'></canvas>
</div>

<div id="custom-alert" class="custom-alert">
    <button onclick="closeCustomAlert()" id="custom-alert-message"></button>
</div>

<script type="module">
    import GameControl from '{{site.baseurl}}/assets/js/turtle/latest/GameControl.js';

    const path = "{{site.baseurl}}";

    // Start game engine
    GameControl.start(path);
</script>
