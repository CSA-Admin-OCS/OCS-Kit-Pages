---
layout: opencs 
title: Gamify Home Base
description: 
permalink: /gamify
menu: nav/home.html
---

<script type="module">
    import { login, pythonURI, javaURI, fetchOptions } from '{{site.baseurl}}/assets/js/api/config.js';
  
    async function verifyAuthentication() {
      const URL = `${javaURI}/api/person/get`;
      try {
        const response = await fetch(URL, fetchOptions);
        if (!response.ok) {
          throw new Error(`Spring server response: ${response.status}`);
        }
        return true; // Successful authentication
      } catch (error) {
        return false; // Authentication failed
      }
    }
  
    window.onload = async function() {
      const isAuthenticated = await verifyAuthentication();
      const loadingElement = document.getElementById('loadingElement');
      
      if (isAuthenticated) {
        loadingElement.style.display = "none";  // Hide the loading screen
      } else {
        // Create a blurred background overlay
        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'; // Semi-transparent black
        overlay.style.backdropFilter = 'blur(10px)'; // Blur effect
        overlay.style.zIndex = '999'; // Ensure it appears above other elements
        document.body.appendChild(overlay);

        // Create the "Please login" message box
        const message = document.createElement('div');
        message.style.position = 'absolute';
        message.style.top = '50%';
        message.style.left = '50%';
        message.style.transform = 'translate(-50%, -50%)';
        message.style.backgroundColor = 'black'; // Solid black background
        message.style.padding = '20px';
        message.style.fontSize = '20px';
        message.style.color = '#fff'; // White text color
        message.style.borderRadius = '10px';
        message.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)'; // Optional shadow for better visibility
        message.style.zIndex = '1000'; // Ensure it appears above the overlay
        message.innerHTML = 'Please login';
        
        // Add the message on top of the overlay
        document.body.appendChild(message);
  
        // Wait for 2 seconds before redirecting
        setTimeout(() => {
          window.location.href = "{{site.baseurl}}/login";  // Redirect to login page
        }, 2000);  // 2000ms = 2 seconds
      }
    }
</script>

{%- comment -%}
  Buttons point at game pages this website has (stock and casino simulations have no pages here).
  The Media Bias Game belongs to the examples feature and hides when that is off.
  Fortune Finders belongs to the finance-sim feature and hides when that is off.
{%- endcomment -%}
<div class="toolkit-buttons">
  <div id="loadingElement" class="loading-container">
      <div class="spinner"></div>
  </div>  
  {%- include kit/url-feature.html url="/gamify/fortuneFindersv1-1" %}
  {%- unless kit_off %}
  <a href="{{site.baseurl}}/gamify/fortuneFindersv1-1" class="toolkit-button" data-feature="{{ kit_feature }}" data-description="An adventure game where you explore levels, talk to NPCs and answer CS questions to earn balance." data-authors="Author: NITD+People">
    <img src="{{site.baseurl}}/images/gamify/lessons/fortune.png" alt="Fortune Finders" />
    <span class="button-name">Fortune Finders</span>
    <div class="description">
      <p>Start at the airport, interact with NPCs and answer CS related questions to earn balance, then head to Wall Street.</p>
    </div>
  </a>
  {%- endunless %}
  <a href="{{site.baseurl}}/gamify/water" class="toolkit-button" data-description="Learn the basics of JS and object oriented programming through hands on learning. Dive deep into the world of game coding in this underwater game where you can interact with different oceanic animals such as turtles, fishes, and more." data-authors="Author: Jane Smith">
    <img src="{{site.baseurl}}/images/gamify/lessons/shark.png" alt="RPG Game" />
    <span class="button-name">RPG Game</span>
    <div class="description">
      <p>Learn the basics of JS and object oriented programming through hands on learning. Dive deep into the world of game coding in this underwater game where you can interact with different oceanic animals such as turtles, fishes, and more.</p>
    </div>
  </a>
  <a href="{{site.baseurl}}/assets/js/GameEnginev1/platformer/endplatformer.html" class="toolkit-button" data-description="Jump, shoot and dodge enemies on the End ship in this side-scrolling platformer." data-authors="Author: Alex Johnson">
    <img src="{{site.baseurl}}/images/gamify/lessons/platformer.png" alt="Platformer Game" />
    <span class="button-name">Platformer Game</span>
    <div class="description">
      <p>Jump, shoot and dodge enemies on the End ship in this side-scrolling platformer.</p>
    </div>
  </a>
</div>

{%- include kit/url-feature.html url="/media" %}
{%- unless kit_off %}
<!-- Second Row of Buttons -->
<div class="toolkit-buttons">
  <a href="{{site.baseurl}}/media" class="toolkit-button" data-feature="{{ kit_feature }}" data-description="Engage in simulations that teach real-world applications of coding and software engineering concepts." data-authors="Author: CodeSim Team">
    <img src="{{site.baseurl}}/images/gamify/lessons/media.png" alt="Media Game" />
    <span class="button-name">Media Bias Game</span>
    <div class="description">
      <p>Drag the images into the correct bins (Left, Center, or Right). You have 3 lives!</p>
    </div>
  </a>
</div>
{%- endunless %}

<link rel="stylesheet" href="{{ '/assets/css/pages/navigation/toolkit/gamify.css' | relative_url }}">
