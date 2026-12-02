import { baseurl, pythonURI, javaURI, fetchOptions, springEnabled } from './config.js';
import { createBackends } from '../login/backend.js';
import { createSession } from '../login/session.js';

// Who is signed in comes from the OCS Login session (assets/js/login/), the same one every sign-in page uses.
const session = createSession(createBackends({ pythonURI, javaURI, fetchOptions, springEnabled }));

console.log("login.js loaded");

document.addEventListener('DOMContentLoaded', function() {
    console.log("Base URL:", baseurl); // Debugging line
    getCredentials(baseurl) // Call the function to get credentials
        .then(data => {
            console.log("Credentials data:", data); // Debugging line
            const loginArea = document.getElementById('loginArea');
            if (data) { // Update the login area based on the data
                loginArea.innerHTML = `
                    <div class="dropdown">
                        <button class="dropbtn">${data.name}</button>
                        <div class="dropdown-content hidden">
                            ${
                                data.roles && Array.isArray(data.roles) && data.roles.length > 0
                                    ? `<div class="roles-list" style="padding: 8px 16px; color: #888; font-size: 0.95em;">
                                        Roles: ${data.roles.map(role => role.name).join(", ")}
                                       </div>
                                       <hr style="margin: 4px 0;">`
                                    : ''
                            }
                            <a href="${baseurl}/profile">Profile</a>
                            <a href="${baseurl}/admin" data-feature-admin>Admin</a>
                            <a href="${baseurl}/logout">Logout</a>
                        </div>
                    </div>
                `;

                // Add click event listener for dropdown toggle
                const dropdownButton = loginArea.querySelector('.dropbtn');
                const dropdownContent = loginArea.querySelector('.dropdown-content');

                dropdownButton.addEventListener('click', (event) => {
                    event.preventDefault(); // Prevent redirection
                    if (dropdownContent.classList.contains('hidden')) {
                        dropdownContent.classList.remove('hidden');
                    } else {
                        dropdownContent.classList.add('hidden');
                    }
                });

                // Add event listener to hide dropdown when clicking outside
                document.addEventListener('click', (event) => {
                    if (!dropdownButton.contains(event.target) && !dropdownContent.contains(event.target)) {
                        dropdownContent.classList.add('hidden'); // Hide dropdown
                    }
                });
            } else {
                // User is not authenticated, then "Login" link is shown
                loginArea.innerHTML = `<a href="${baseurl}/login">Login</a>`;
            }
            // Tell the kit runtime who is signed in (shows data-feature-admin items to Admins)
            document.dispatchEvent(new CustomEvent('ocs:user', { detail: data || null }));
            // Set loginArea opacity to 1
            loginArea.style.opacity = "1";
        })
        .catch(err => {
            console.error("Error fetching credentials: ", err);
            // Show login link on error
            const loginArea = document.getElementById('loginArea');
            if (loginArea) {
                loginArea.innerHTML = `<a href="${baseurl}/login">Login</a>`;
            }
        });
});

function getCredentials(baseurl) {
    // session.currentUser() is Flask's GET /api/id, and null when nobody is signed in or Flask can't be reached
    return session.currentUser();
}
