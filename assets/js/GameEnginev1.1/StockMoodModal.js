class StockMoodModal {
    constructor(endpoint = '/api/stock-mood') {
      this.endpoint = endpoint;
      this.modal = null;
      this.createModal();
    }
  
    createModal() {
      this.modal = document.createElement('div');
      this.modal.id = 'stockMoodModal';
      this.modal.classList.add('stockmoodmodal-modal');
  
      this.modal.innerHTML = `
        <div class="stockmoodmodal-muted-text">
          📈 How are you feeling about the stock market today?
        </div>
        <div class="stockmoodmodal-stack">
          <button data-mood="Good" class="stockmoodmodal-text-surface-3">Good</button>
          <button data-mood="Medium" class="stockmoodmodal-text-surface-2">Medium</button>
          <button data-mood="Bad" class="stockmoodmodal-text-surface">Bad</button>
        </div>
      `;
  
      const buttons = this.modal.querySelectorAll('button');
      buttons.forEach(button => {
        button.addEventListener('click', () => this.handleMoodClick(button.dataset.mood));
      });
  
      document.body.appendChild(this.modal);
      console.log("📊 Stock Mood Modal created successfully.");
    }
  
    async handleMoodClick(mood) {
      try {
        const response = await fetch(this.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            mood,
            timestamp: new Date().toISOString()
          })
        });
  
        if (!response.ok) throw new Error('Failed to send mood');
        const result = await response.json();
        alert(`Thanks for your response: ${mood}`);
        console.log("✅ Mood successfully sent to backend:", result);
  
      } catch (err) {
        console.error("❌ Error sending mood:", err);
        alert("Oops! Something went wrong while submitting your mood.");
      }
    }
  }
  
  export default StockMoodModal;
  