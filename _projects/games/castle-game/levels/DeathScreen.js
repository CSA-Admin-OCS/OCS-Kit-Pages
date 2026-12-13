let restartScheduled = false;

// Define the death screen
function showDeathScreen(player, message="The Scythes have claimed another soul!") {
    if (restartScheduled) return;
    restartScheduled = true;

    // === FREEZE THE GAME ===
    // Access the game control through the player's game environment
    const gameControl = player.gameEnv.gameControl;
    if (gameControl) {
        console.log('Freezing game due to player death');
        gameControl.isPaused = true;
    }

    // === PLAYER DEATH: ALL FUNCTIONALITY INLINE ===
                        
                        // 1. Play death animation - particle effect
    const playerX = player.position.x;
    const playerY = player.position.y;
    
    // Create explosion effect
    const gameContainer = player.gameEnv.canvasContainer || player.gameEnv.container || document.body;
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.classList.add('deathscreen-particle');
        particle.style.width = '5px';
        particle.style.height = '5px';
        particle.style.left = `${playerX + player.width/2}px`;
        particle.style.top = `${playerY + player.height/2}px`;
        particle.style.zIndex = '9999';
        gameContainer.appendChild(particle);
        
        // Animate particles outward
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        const distance = Math.random() * 100 + 50;
        
        const destX = Math.cos(angle) * distance;
        const destY = Math.sin(angle) * distance;
        
        particle.animate(
            [
                { transform: 'translate(0, 0)', opacity: 1 },
                { transform: `translate(${destX}px, ${destY}px)`, opacity: 0 }
            ],
            {
                duration: 1000,
                easing: 'ease-out',
                fill: 'forwards'
            }
        );
        
        // Remove particle after animation
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, 1000);
    }
    
    // 2. Show death message dialog
    const deathMessage = document.createElement('div');
    deathMessage.classList.add('deathscreen-death-message');
    deathMessage.style.top = '50%';
    deathMessage.style.left = '50%';
    deathMessage.style.transform = 'translate(-50%, -50%)';
    deathMessage.style.zIndex = '10000';
    deathMessage.style.width = '400px';
    deathMessage.innerHTML = `
        <div class="deathscreen-spaced">☠️ YOU DIED ☠️</div>
        <div class="deathscreen-text-2">${message}</div>
        <div class="deathscreen-text">Restarting in 3 seconds...</div>
    `;
    
    document.body.appendChild(deathMessage);
    
    // Remove message after delay
    setTimeout(() => {
        if (deathMessage.parentNode) {
            deathMessage.parentNode.removeChild(deathMessage);
        }
    }, 2000);
    
    // 3. Reset the level after a short delay
    setTimeout(() => {
        // Clean up any lingering resources before restart
        try {
            if (self && self.timerInterval) {
                clearInterval(self.timerInterval);
            }
        } catch (error) {
            console.warn('DeathScreen cleanup failed:', error);
        }

        if (gameControl && typeof gameControl.transitionToLevel === 'function') {
            try {
                gameControl.isPaused = false;
                gameControl.transitionToLevel();
            } catch (error) {
                console.error('Failed to restart level:', error);
            }
        } else {
            console.warn('DeathScreen could not restart level (missing gameControl).');
        }
        restartScheduled = false;
    }, 3000); // 3 second delay before reset
}

export default showDeathScreen;
