/**
 * TouchControls - Virtual D-pad for mobile WASD simulation
 * Creates on-screen buttons that simulate keyboard WASD input
 */
class TouchControls {
    /**
     * @param {object} gameEnv - Game environment
     * @param {object} options - { keyMap, interactLabel, position, id }
     *   keyMap: {up, left, down, right, interact} (keyCodes)
     *   interactLabel: string (e.g. 'e' or 'u')
     *   position: 'left' | 'right' (default: 'left')
     *   id: string (for unique DOM id)
     */
    constructor(gameEnv, options = {}) {
        this.gameEnv = gameEnv;
        this.isVisible = false;
        this.controlsContainer = null;
        this.activeButtons = new Set();
        this.buttonMap = options.mapping;
        this.interactLabel = options.interactLabel;
        this.position = options.position;
        this.domId = options.id || 'touch-controls';
        this.init();
        this.detectMobile();
    }

    /**
     * Detect if device supports touch and show/hide controls accordingly
     */
    detectMobile() {
        const hasTouchscreen = ('ontouchstart' in window) || 
                              (navigator.maxTouchPoints > 0) || 
                              (navigator.msMaxTouchPoints > 0);
        
        // Also check for mobile user agents as backup
        const isMobileUserAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        // Show controls if device has touch capabilities OR is mobile
        if (hasTouchscreen || isMobileUserAgent) {
            this.show();
        } else {
            this.hide();
        }
    }

    /**
     * Initialize the touch controls UI
     */
    init() {
        // Create controls container
        this.controlsContainer = document.createElement('div');
        this.controlsContainer.id = this.domId;
        // Position left or right (see .touch-controls--right / --left in Sass)
        this.controlsContainer.className = 'touch-controls touch-controls--' + (this.position === 'right' ? 'right' : 'left');
        this.controlsContainer.innerHTML = `
            <div class="dpad-container">
                <div class="dpad-button dpad-up" data-direction="up">↑</div>
                <div class="dpad-button dpad-left" data-direction="left">←</div>
                <div class="dpad-button dpad-right" data-direction="right">→</div>
                <div class="dpad-button dpad-down" data-direction="down">↓</div>
                <div class="interact-button" data-direction="interact">${this.interactLabel}</div>
            </div>
        `;

        // Add to DOM
        document.body.appendChild(this.controlsContainer);
        
        // Bind events
        this.bindEvents();
    }

    /**
     * Bind touch events to the virtual buttons
     */
    bindEvents() {
        const buttons = this.controlsContainer.querySelectorAll('[data-direction]');
        
        buttons.forEach(button => {
            const direction = button.dataset.direction;
            
            // Touch events
            button.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleButtonPress(direction, true);
            });
            
            button.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.handleButtonPress(direction, false);
            });
            
            button.addEventListener('touchcancel', (e) => {
                e.preventDefault();
                this.handleButtonPress(direction, false);
            });
            
            // Mouse events for desktop testing
            button.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.handleButtonPress(direction, true);
            });
            
            button.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.handleButtonPress(direction, false);
            });
            
            button.addEventListener('mouseleave', (e) => {
                this.handleButtonPress(direction, false);
            });
        });
    }

    /**
     * Handle virtual button press/release
     * @param {string} direction - The direction button pressed
     * @param {boolean} isPressed - Whether button is pressed or released
     */
    handleButtonPress(direction, isPressed) {
        const keyCode = this.buttonMap[direction];
        const button = this.controlsContainer.querySelector(`[data-direction="${direction}"]`);
        
        if (isPressed) {
            this.activeButtons.add(direction);
            button.classList.add('pressed');
            
            // Simulate keydown event
            this.dispatchKeyEvent('keydown', keyCode);
        } else {
            this.activeButtons.delete(direction);
            button.classList.remove('pressed');
            
            // Simulate keyup event
            this.dispatchKeyEvent('keyup', keyCode);
        }
    }

    /**
     * Dispatch synthetic keyboard events
     * @param {string} type - Event type ('keydown' or 'keyup')
     * @param {number} keyCode - The key code to simulate
     */
    dispatchKeyEvent(type, keyCode) {
        // Map keyCode to key string for WASD/E or IJKL/U
        let key = undefined;
        switch (keyCode) {
            case 87: key = 'w'; break;
            case 65: key = 'a'; break;
            case 83: key = 's'; break;
            case 68: key = 'd'; break;
            case 69: key = 'e'; break;
            case 73: key = 'i'; break;
            case 74: key = 'j'; break;
            case 75: key = 'k'; break;
            case 76: key = 'l'; break;
            case 85: key = 'u'; break;
            default: key = undefined;
        }
        // Special handling: if this is the interact button, set key to match interactLabel if possible
        if (this.buttonMap && this.buttonMap.interact === keyCode && this.interactLabel) {
            key = this.interactLabel;
        }
        const event = new KeyboardEvent(type, {
            keyCode: keyCode,
            which: keyCode,
            key: key,
            bubbles: true,
            cancelable: true
        });
        document.dispatchEvent(event);
    }

    /**
     * Visually highlight the interact button (when near an NPC)
     */
    showInteractButton() {
        const interactButton = this.controlsContainer?.querySelector('.interact-button');
        if (interactButton) {
            interactButton.classList.add('pulse');
        }
    }

    /**
     * Remove highlight from the interact button (when not near an NPC)
     */
    hideInteractButton() {
        const interactButton = this.controlsContainer?.querySelector('.interact-button');
        if (interactButton) {
            interactButton.classList.remove('pulse');
        }
    }

    /**
     * Check if interact button is currently highlighted
     */
    isInteractButtonVisible() {
        const interactButton = this.controlsContainer?.querySelector('.interact-button');
        return interactButton?.classList.contains('pulse') || false;
    }

    /**
     * Show the touch controls
     */
    show() {
        if (this.controlsContainer) {
            this.controlsContainer.style.display = 'block';
            this.isVisible = true;
        }
    }

    /**
     * Hide the touch controls
     */
    hide() {
        if (this.controlsContainer) {
            this.controlsContainer.style.display = 'none';
            this.isVisible = false;
        }
    }

    /**
     * Toggle visibility of touch controls
     */
    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    /**
     * Clean up the touch controls
     */
    destroy() {
        if (this.controlsContainer && this.controlsContainer.parentNode) {
            this.controlsContainer.parentNode.removeChild(this.controlsContainer);
        }
    }
}

export default TouchControls;