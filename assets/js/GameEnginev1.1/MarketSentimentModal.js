class MarketSentimentModal {
  constructor(javaURI, Game) {
    this.javaURI = javaURI;
    this.Game = Game;
    this.statsInterval = null;
  }

  create() {
    const sentimentModal = document.createElement('div');
    sentimentModal.classList.add('marketsentimentmodal-sentiment-modal');

    sentimentModal.innerHTML = `
      <div class="container py-3">
        <h2 class="text-center mb-4 fintech-green-text">Market Sentiment Tracker</h2>
        
        <!-- Submit Sentiment Form -->
        <div class="row justify-content-center mb-4">
          <div class="col-md-6">
            <div class="card marketsentimentmodal-card">
              <div class="card-body">
                <h5 class="card-title fintech-green-text">Submit Your Market Sentiment</h5>
                <form id="sentimentForm">
                  <div class="mb-3">
                    <label class="form-label">Market Sentiment</label>
                    <div class="d-flex gap-3">
                      <div class="form-check">
                        <input class="form-check-input" type="radio" name="sentiment" id="bullish" value="bullish" required>
                        <label class="form-check-label" for="bullish">
                          Bullish 📈
                        </label>
                      </div>
                      <div class="form-check">
                        <input class="form-check-input" type="radio" name="sentiment" id="bearish" value="bearish" required>
                        <label class="form-check-label" for="bearish">
                          Bearish 📉
                        </label>
                      </div>
                    </div>
                  </div>
                  <div class="mb-3">
                    <label for="reasoning" class="form-label">Your Reasoning</label>
                    <textarea class="form-control marketsentimentmodal-reasoning" id="reasoning" rows="3" required></textarea>
                  </div>
                  <button type="submit" class="btn btn-success">Submit Vote</button>
                </form>
              </div>
            </div>
          </div>
      </div>

        <!-- Statistics Display -->
        <div class="row justify-content-center">
          <div class="col-md-8">
            <div class="stats-container marketsentimentmodal-stats-container">
              <div class="d-flex align-items-center justify-content-between mb-4">
                <h3 class="mb-0 marketsentimentmodal-mb-0">Community sentiment</h3>
                <span class="text-muted marketsentimentmodal-text-muted"><span id="totalVotes">0</span> votes</span>
              </div>

              <!-- Progress Bar Container -->
              <div class="sentiment-progress-container mb-4 marketsentimentmodal-sentiment-progress-container">
                <div id="bullishProgress" class="marketsentimentmodal-bullish-progress"></div>
                <div id="bearishProgress" class="marketsentimentmodal-bearish-progress"></div>
              </div>

              <!-- Percentages Display -->
              <div class="d-flex justify-content-between mb-4">
                <div class="d-flex align-items-center">
                  <span class="sentiment-arrow marketsentimentmodal-sentiment-arrow-green-text">↗</span>
                  <span id="bullishPercentage" class="marketsentimentmodal-bullish-percentage">0%</span>
                </div>
                <div class="d-flex align-items-center">
                  <span id="bearishPercentage" class="marketsentimentmodal-bearish-percentage">0%</span>
                  <span class="sentiment-arrow marketsentimentmodal-sentiment-arrow">↘</span>
                </div>
              </div>

              <!-- Sentiment Buttons -->
              <div class="d-flex gap-3 mb-4">
                <button id="bullishBtn" class="btn w-50 marketsentimentmodal-bullish-btn">
                  <span class="sentiment-arrow">↗</span> Bullish
                </button>
                <button id="bearishBtn" class="btn w-50 marketsentimentmodal-bearish-btn">
                  <span class="sentiment-arrow">↘</span> Bearish
                </button>
              </div>

              <!-- Tab Navigation -->
              <div class="d-flex mb-3">
                <button class="btn btn-link px-3 active marketsentimentmodal-btn-outlined">Top</button>
                <button class="btn btn-link px-3 marketsentimentmodal-btn">Latest</button>
              </div>

              <!-- Recent Votes History -->
              <div class="vote-history marketsentimentmodal-vote-history" id="voteHistory">
                <!-- Vote history will be populated here -->
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Create modal with improved close functionality
    const modalOverlay = document.createElement('div');
    modalOverlay.classList.add('marketsentimentmodal-modal-overlay');

    // Add close button
    const closeButton = document.createElement('button');
    closeButton.className = 'btn-close btn-close-white position-absolute';
    closeButton.classList.add('marketsentimentmodal-close-button');
    sentimentModal.appendChild(closeButton);

    // Function to close modal
    const closeModal = () => {
      clearInterval(this.statsInterval);
      document.body.removeChild(modalOverlay);
    };

    // Close on button click
    closeButton.onclick = closeModal;

    // Close on overlay click
    modalOverlay.onclick = (e) => {
      if (e.target === modalOverlay) {
        closeModal();
      }
    };

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    });

    modalOverlay.appendChild(sentimentModal);
    document.body.appendChild(modalOverlay);

    // Function to update the UI with current stats
    const updateStats = (stats) => {
      const bullishPercentage = stats.bullishPercentage;
      const bearishPercentage = stats.bearishPercentage;
      
      document.getElementById('bullishPercentage').textContent = `${bullishPercentage}%`;
      document.getElementById('bearishPercentage').textContent = `${bearishPercentage}%`;
      document.getElementById('totalVotes').textContent = stats.totalVotes;
      
      document.getElementById('bullishProgress').style.width = `${bullishPercentage}%`;
      document.getElementById('bearishProgress').style.width = `${bearishPercentage}%`;

      // Add hover effects to sentiment buttons
      ['bullishBtn', 'bearishBtn'].forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) {
          btn.onmouseover = function() {
            this.style.transform = 'translateY(-2px)';
            this.classList.add('marketsentimentmodal-part');
          };
          btn.onmouseout = function() {
            this.style.transform = 'translateY(0)';
            this.classList.add('marketsentimentmodal-part-2');
          };
        }
      });

      // Update vote history with modern styling
      const voteHistory = document.getElementById('voteHistory');
      voteHistory.innerHTML = '';
      
      if (stats.recentVotes) {
        stats.recentVotes.slice().reverse().forEach(vote => {
          const isBullish = vote.sentiment.toLowerCase() === 'bullish';
          const voteElement = document.createElement('div');
          voteElement.className = 'vote-card mb-3';
          voteElement.classList.add('marketsentimentmodal-vote-element');
          
          const date = new Date(vote.timestamp);
          const formattedDate = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          
          voteElement.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">
              <div class="vote-content marketsentimentmodal-vote-content">
                <p class="mb-2 marketsentimentmodal-mb-2">${vote.reasoning}</p>
                <small class="marketsentimentmodal-muted-text">${formattedDate}</small>
              </div>
              <div class="sentiment-badge">
                <span class="sentiment-pill ${isBullish ? 'is-bullish' : 'is-bearish'}">
                  ${isBullish ? '↗' : '↘'} ${vote.sentiment}
                </span>
              </div>
            </div>
          `;
          voteHistory.appendChild(voteElement);
        });
      }
    };

    // Function to fetch current stats
    const fetchStats = async () => {
      try {
        const response = await fetch(this.javaURI + `/rpg_answer/market-stats`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          credentials: 'include'
        });
        
        if (!response.ok) {
          console.error('Server response:', await response.text());
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const stats = await response.json();
        updateStats(stats);
      } catch (error) {
        console.error('Error fetching stats:', error);
        const errorMessage = error.message || 'Network error - server may be down';
        document.getElementById('bullishPercentage').textContent = 'N/A';
        document.getElementById('bearishPercentage').textContent = 'N/A';
        document.getElementById('totalVotes').textContent = '0';
        document.getElementById('voteHistory').innerHTML = `
          <div class="alert alert-danger">
            Unable to load market data: ${errorMessage}
            <br><small>Please check server connection and try again.</small>
          </div>
        `;
      }
    };

    // Handle form submission with real-time updates
    const sentimentForm = document.getElementById('sentimentForm');
    sentimentForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitButton = sentimentForm.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Submitting...';
      
      const formData = {
        personId: this.Game.id || 1,
        sentiment: document.querySelector('input[name="sentiment"]:checked').value,
        reasoning: document.getElementById('reasoning').value,
        timestamp: Date.now()
      };

      try {
        const response = await fetch(this.javaURI + `/rpg_answer/market-sentiment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(formData)
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
        }

        const stats = await response.json();
        updateStats(stats);
        sentimentForm.reset();
        
        // Show success message
        const successAlert = document.createElement('div');
        successAlert.className = 'alert alert-success mt-3';
        successAlert.textContent = 'Your vote has been submitted successfully!';
        sentimentForm.appendChild(successAlert);
        setTimeout(() => successAlert.remove(), 3000);
        
        // Trigger an immediate stats refresh
        await fetchStats();
        
      } catch (error) {
        console.error('Error submitting vote:', error);
        
        const errorAlert = document.createElement('div');
        errorAlert.className = 'alert alert-danger mt-3';
        errorAlert.textContent = `Failed to submit vote: ${error.message}`;
        sentimentForm.appendChild(errorAlert);
        setTimeout(() => errorAlert.remove(), 3000);
        
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Submit Vote';
      }
    });

    // Initial stats fetch
    fetchStats();
    
    // Refresh stats more frequently (every 5 seconds)
    this.statsInterval = setInterval(fetchStats, 5000);
  }
}

export default MarketSentimentModal; 