class MarketSentimentModal {
  constructor(javaURI, Game) {
    this.javaURI = javaURI;
    this.Game = Game;
    this.statsInterval = null;
  }

  create() {
    const sentimentModal = document.createElement('div');
    sentimentModal.classList.add('ocs-marketsentimentmodal-21');

    sentimentModal.innerHTML = `
      <div class="container py-3">
        <h2 class="text-center mb-4 ocs-fintech-1">Market Sentiment Tracker</h2>
        
        <!-- Submit Sentiment Form -->
        <div class="row justify-content-center mb-4">
          <div class="col-md-6">
            <div class="card ocs-marketsentimentmodal-20">
              <div class="card-body">
                <h5 class="card-title ocs-fintech-1">Submit Your Market Sentiment</h5>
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
                    <textarea class="form-control ocs-marketsentimentmodal-19" id="reasoning" rows="3" required></textarea>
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
            <div class="stats-container ocs-marketsentimentmodal-18">
              <div class="d-flex align-items-center justify-content-between mb-4">
                <h3 class="mb-0 ocs-marketsentimentmodal-17">Community sentiment</h3>
                <span class="text-muted ocs-marketsentimentmodal-16"><span id="totalVotes">0</span> votes</span>
              </div>

              <!-- Progress Bar Container -->
              <div class="sentiment-progress-container mb-4 ocs-marketsentimentmodal-15">
                <div id="bullishProgress" class="ocs-marketsentimentmodal-14"></div>
                <div id="bearishProgress" class="ocs-marketsentimentmodal-13"></div>
              </div>

              <!-- Percentages Display -->
              <div class="d-flex justify-content-between mb-4">
                <div class="d-flex align-items-center">
                  <span class="sentiment-arrow ocs-marketsentimentmodal-12">↗</span>
                  <span id="bullishPercentage" class="ocs-marketsentimentmodal-11">0%</span>
                </div>
                <div class="d-flex align-items-center">
                  <span id="bearishPercentage" class="ocs-marketsentimentmodal-10">0%</span>
                  <span class="sentiment-arrow ocs-marketsentimentmodal-9">↘</span>
                </div>
              </div>

              <!-- Sentiment Buttons -->
              <div class="d-flex gap-3 mb-4">
                <button id="bullishBtn" class="btn w-50 ocs-marketsentimentmodal-8">
                  <span class="sentiment-arrow">↗</span> Bullish
                </button>
                <button id="bearishBtn" class="btn w-50 ocs-marketsentimentmodal-7">
                  <span class="sentiment-arrow">↘</span> Bearish
                </button>
              </div>

              <!-- Tab Navigation -->
              <div class="d-flex mb-3">
                <button class="btn btn-link px-3 active ocs-marketsentimentmodal-6">Top</button>
                <button class="btn btn-link px-3 ocs-marketsentimentmodal-5">Latest</button>
              </div>

              <!-- Recent Votes History -->
              <div class="vote-history ocs-marketsentimentmodal-4" id="voteHistory">
                <!-- Vote history will be populated here -->
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Create modal with improved close functionality
    const modalOverlay = document.createElement('div');
    modalOverlay.classList.add('ocs-marketsentimentmodal-22');

    // Add close button
    const closeButton = document.createElement('button');
    closeButton.className = 'btn-close btn-close-white position-absolute';
    closeButton.classList.add('ocs-marketsentimentmodal-23');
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
            this.classList.add('ocs-marketsentimentmodal-24');
          };
          btn.onmouseout = function() {
            this.style.transform = 'translateY(0)';
            this.classList.add('ocs-marketsentimentmodal-25');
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
          voteElement.classList.add('ocs-marketsentimentmodal-26');
          
          const date = new Date(vote.timestamp);
          const formattedDate = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          
          voteElement.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">
              <div class="vote-content ocs-marketsentimentmodal-3">
                <p class="mb-2 ocs-marketsentimentmodal-2">${vote.reasoning}</p>
                <small class="ocs-marketsentimentmodal-1">${formattedDate}</small>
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