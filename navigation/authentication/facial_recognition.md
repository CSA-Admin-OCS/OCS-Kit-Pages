---
layout: page
title: Facial Recognition Login
permalink: /facial-login
search_exclude: true
show_reading_time: false
---

<link rel="stylesheet" href="{{ '/assets/css/pages/navigation/authentication/facial_recognition.css' | relative_url }}">

<div class="login-container">
    <h1>Facial Recognition Login</h1>
    <video id="video" width="320" height="240" autoplay></video>
    <canvas id="canvas" width="320" height="240" class="feedback-foundation-hidden"></canvas>

    <img id="capturedImage" class="feedback-foundation-hidden" width="320" height="240">

    <div id="imagePreviewContainer" class="facial-recognition-image-preview-container">
        <h3 class="facial-recognition-spaced">Captured Image:</h3>
        <img id="previewImage" src="" class="feedback-foundation-hidden" width="320" height="240">
    </div>

    <button class="capture-button" onclick="captureImage()">Capture Image</button>
    <button class="submit-button" onclick="submitImage()" disabled>Login</button>
</div>

<script type="module">
import { pythonURI } from '{{ site.baseurl }}/assets/js/api/config.js';

window.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const capturedImage = document.getElementById('capturedImage');
    const previewImage = document.getElementById('previewImage');
    const submitButton = document.querySelector('.submit-button');

    // Start webcam stream
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
        })
        .catch(err => {
            console.error("Camera access denied: ", err);
        });

    // Capture image from video and show preview
    function captureImage() {
        const context = canvas.getContext('2d');

        context.save();
        context.scale(-1, 1);
        context.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
        context.restore();

        const imageData = canvas.toDataURL('image/png');

        // Show preview images
        capturedImage.src = imageData;
        capturedImage.style.display = 'block';

        previewImage.src = imageData;
        previewImage.style.display = 'block';

        submitButton.disabled = false;
    }

    // Submit image to backend for facial authentication
    function submitImage() {
        const imageData = canvas.toDataURL('image/png');

        fetch(`${pythonURI}/facial/authenticate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ image: imageData })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert(`Welcome back, ${data.user.name || data.user.uid}!`);
                window.location.href = '/pages/gamify'; // Redirect on success
            } else {
                alert('Face not recognized. Please try again.');
            }
        })
        .catch(error => {
            console.error('Error submitting image:', error);
            alert('Something went wrong. Please try again.');
        });
    }

    // Expose functions to global scope
    window.captureImage = captureImage;
    window.submitImage = submitImage;
});
</script>
